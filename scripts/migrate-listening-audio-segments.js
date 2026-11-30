'use strict';

const fs = require('node:fs');
const { findServiceAccountPath } = require('./import-test');

const SEGMENT_STARTS = Object.freeze({
  vol6_listening_test1: [0, 397, 703, 1043],
  vol6_listening_test2: [0, 392, 706, 1059],
  vol6_listening_test3: [0, 440, 763, 1124],
  vol6_listening_test4: [0, 413, 779, 1133],
  vol6_listening_test5: [0, 389, 706, 1024],
  vol6_listening_test6: [0, 391, 715, 1058],
  orig_vol3_listening_test1: [0, 441.92, 834.43, 1235.78],
  orig_vol3_listening_test2: [0, 413.17, 876.89, 1245.94],
  orig_vol3_listening_test3: [0, 431.86, 802.74, 1123.54],
  orig_vol3_listening_test4: [0, 516.55, 927.35, 1360.97],
  orig_vol7_listening_test1: [0, 412.73, 785.38, 1170.29],
  orig_vol7_listening_test2: [0, 441.77, 840.63, 1250.67],
  orig_vol7_listening_test3: [0, 546.89, 937.36, 1343.13],
  orig_vol7_listening_test4: [0, 492.90, 913.96, 1355.77],
  orig_vol7_listening_test5: [0, 387.60, 715.43, 1098.16],
  orig_vol7_listening_test6: [0, 365.90, 765.45, 1131.72],
  orig_vol7_listening_test7: [0, 324.51, 715.32, 1111.55],
  orig_vol7_listening_test8: [0, 580.35, 917.29, 1267.50],
  orig_vol7_listening_test9: [0, 382.53, 773.46, 1182.09],
  orig_vol7_listening_test10: [0, 425.09, 809.84, 1224.36],
  orig_vol8_listening_test1: [0, 416.68, 771.97, 1180.92],
  orig_vol8_listening_test2: [0, 408.95, 814.86, 1259.63],
  orig_vol8_listening_test3: [0, 456.95, 808.24, 1253.22],
  orig_vol8_listening_test4: [0, 343.04, 695.26, 1088.72],
  orig_vol8_listening_test5: [0, 562.20, 969.11, 1513.18],
  orig_vol8_listening_test6: [0, 475.62, 836.76, 1235.11],
  orig_vol8_listening_test7: [0, 408.53, 794.51, 1208.61],
  orig_vol8_listening_test8: [0, 443.39, 878.36, 1223.03],
  orig_vol9_listening_test1: [0, 370.78, 775.74, 1169.13],
  orig_vol9_listening_test2: [0, 432.14, 930.32, 1331.64],
  orig_vol9_listening_test3: [0, 579.17, 916.24, 1355.16],
  orig_vol9_listening_test4: [0, 458.14, 869.70, 1180.82],
  orig_vol9_listening_test5: [0, 305.77, 658.87, 1073.82],
  orig_vol9_listening_test6: [0, 398.28, 719.11, 1145.96],
  orig_vol9_listening_test7: [0, 382.10, 759.32, 1184.33],
  orig_vol9_listening_test8: [0, 370.71, 702.16, 1087.01],
  orig_vol9_listening_test9: [0, 474.65, 887.05, 1326.76]
});

function validateStarts(id, starts) {
  if (!Array.isArray(starts) || starts.length !== 4 || starts[0] !== 0) {
    throw new Error(`Invalid four-part segment boundaries for ${id}`);
  }
  if (starts.some((value, index) => !Number.isFinite(value)
    || (index > 0 && value <= starts[index - 1]))) {
    throw new Error(`Segment boundaries must be finite and increasing for ${id}`);
  }
}

function buildSegmentedParts(id, parts) {
  const starts = SEGMENT_STARTS[id];
  if (!starts) throw new Error(`No segment boundaries configured for ${id}`);
  validateStarts(id, starts);
  if (!Array.isArray(parts) || parts.length !== 4) {
    throw new Error(`Expected four Listening parts in tests/${id}`);
  }

  const audioUrls = parts.map(part => String(part.audioUrl || '').trim());
  if (!audioUrls[0] || audioUrls.some(url => url !== audioUrls[0])) {
    throw new Error(`Expected one shared, non-empty audio URL across tests/${id}`);
  }

  return parts.map((part, index) => {
    const updated = { ...part, audioStartSeconds: starts[index] };
    if (index < starts.length - 1) updated.audioEndSeconds = starts[index + 1];
    else delete updated.audioEndSeconds;
    return updated;
  });
}

function initFirestore() {
  const admin = require('firebase-admin');
  if (!admin.apps.length) {
    const projectId = process.env.FIREBASE_PROJECT_ID || process.env.GCLOUD_PROJECT || 'khanh-ielts-v2';
    const keyPath = findServiceAccountPath();
    if (keyPath) {
      const serviceAccount = JSON.parse(fs.readFileSync(keyPath, 'utf8'));
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        projectId: serviceAccount.project_id || projectId
      });
    } else {
      admin.initializeApp({ projectId });
    }
  }
  return admin.firestore();
}

async function main() {
  const apply = process.argv.includes('--apply');
  const admin = require('firebase-admin');
  const db = initFirestore();
  let updatedDocuments = 0;

  try {
    for (const [id, starts] of Object.entries(SEGMENT_STARTS)) {
      validateStarts(id, starts);
      const ref = db.collection('tests').doc(id);
      const snapshot = await ref.get();
      if (!snapshot.exists) throw new Error(`Firestore document tests/${id} does not exist`);
      const live = snapshot.data();
      if (live.module !== 'listening') throw new Error(`Firestore document tests/${id} is not Listening`);

      const parts = buildSegmentedParts(id, live.parts);
      const changed = parts.some((part, index) =>
        part.audioStartSeconds !== live.parts[index].audioStartSeconds
        || part.audioEndSeconds !== live.parts[index].audioEndSeconds);

      if (apply && changed) {
        await db.runTransaction(async transaction => {
          const current = await transaction.get(ref);
          if (!current.exists) throw new Error(`Firestore document tests/${id} was deleted`);
          const latest = current.data();
          if (latest.module !== 'listening') throw new Error(`Firestore document tests/${id} is not Listening`);
          transaction.update(ref, { parts: buildSegmentedParts(id, latest.parts) });
        });
        updatedDocuments++;
      }

      const status = apply
        ? changed ? '[UPDATED]' : '[UNCHANGED]'
        : changed ? '[WOULD UPDATE]' : '[UNCHANGED]';
      console.log(`${status} ${id}: ${starts.join(' / ')}s`);
    }

    console.log(JSON.stringify({
      mode: apply ? 'apply' : 'dry-run',
      documents: Object.keys(SEGMENT_STARTS).length,
      updatedDocuments
    }, null, 2));
  } finally {
    if (admin.apps.length) await admin.app().delete();
  }
}

if (require.main === module) {
  main().catch(error => {
    console.error(`Listening audio segment migration failed: ${error.message}`);
    process.exitCode = 1;
  });
}

module.exports = { SEGMENT_STARTS, buildSegmentedParts, validateStarts };
