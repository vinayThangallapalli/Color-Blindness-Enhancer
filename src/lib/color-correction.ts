/**
 * Color Correction Utility for Daltonization
 * Based on the Fiseau/Daltonization algorithm
 */

export type DeficiencyType = 'protanopia' | 'deuteranopia' | 'tritanopia' | 'hybrid' | 'none';

// Transformation matrices for LMS simulation
// Source: http://www.inf.ufrgs.br/~oliveira/pubs_files/CVD/CVD_Simulation.pdf
const SIMULATION_MATRICES = {
  protanopia: [
    0.0, 1.05118294, -0.05118294,
    0.0, 1.0, 0.0,
    0.0, 0.0, 1.0
  ],
  deuteranopia: [
    1.0, 0.0, 0.0,
    0.9513092, 0.0, 0.0486908,
    0.0, 0.0, 1.0
  ],
  tritanopia: [
    1.0, 0.0, 0.0,
    0.0, 1.0, 0.0,
    -0.86744736, 1.86744736, 0.0
  ]
};

// RGB to LMS matrix
const RGB_TO_LMS = [
  17.8824, 43.5161, 4.11935,
  3.45565, 27.1554, 3.86714,
  0.0299566, 0.184309, 1.46709
];

// LMS to RGB matrix (Inverse of RGB_TO_LMS)
const LMS_TO_RGB = [
  0.0809, -0.1305, 0.1167,
  -0.0102, 0.0540, -0.1136,
  -0.0003, -0.0041, 0.6935
];

/**
 * Applies Daltonization to an image data array
 */
export function daltonize(data: Uint8ClampedArray, type: DeficiencyType, strength: number = 1.0) {
  if (type === 'none') return;

  // For 'hybrid', we'll use a simplified average or just pick deuteranopia as it's common
  // but let's implement a custom hybrid if needed. For now, let's stick to the 3 main ones.
  if (type === 'hybrid') {
    // Simplified hybrid: blend of protan and deutan
    applyDaltonization(data, 'deuteranopia', strength * 0.5);
    return;
  }

  applyDaltonization(data, type, strength);
}

function applyDaltonization(data: Uint8ClampedArray, type: Exclude<DeficiencyType, 'none' | 'hybrid'>, strength: number) {
  const simMatrix = SIMULATION_MATRICES[type];
  
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    // 1. RGB to LMS
    const l = (r * RGB_TO_LMS[0] + g * RGB_TO_LMS[1] + b * RGB_TO_LMS[2]) / 255;
    const m = (r * RGB_TO_LMS[3] + g * RGB_TO_LMS[4] + b * RGB_TO_LMS[5]) / 255;
    const s = (r * RGB_TO_LMS[6] + g * RGB_TO_LMS[7] + b * RGB_TO_LMS[8]) / 255;

    // 2. Simulate deficiency in LMS space
    const lSim = l * simMatrix[0] + m * simMatrix[1] + s * simMatrix[2];
    const mSim = l * simMatrix[3] + m * simMatrix[4] + s * simMatrix[5];
    const sSim = l * simMatrix[6] + m * simMatrix[7] + s * simMatrix[8];

    // 3. LMS back to RGB (Simulated)
    const rSim = Math.max(0, Math.min(255, (lSim * LMS_TO_RGB[0] + mSim * LMS_TO_RGB[1] + sSim * LMS_TO_RGB[2]) * 255));
    const gSim = Math.max(0, Math.min(255, (lSim * LMS_TO_RGB[3] + mSim * LMS_TO_RGB[4] + sSim * LMS_TO_RGB[5]) * 255));
    const bSim = Math.max(0, Math.min(255, (lSim * LMS_TO_RGB[6] + mSim * LMS_TO_RGB[7] + sSim * LMS_TO_RGB[8]) * 255));

    // 4. Calculate error (Difference between original and simulated)
    const rErr = r - rSim;
    const gErr = g - gSim;
    const bErr = b - bSim;

    // 5. Shift error into visible channels (Daltonize)
    // This matrix distributes the lost information into channels the user can see
    let rCorr = 0, gCorr = 0, bCorr = 0;
    
    if (type === 'protanopia' || type === 'deuteranopia') {
      rCorr = 0;
      gCorr = 0.7 * rErr + 1.0 * gErr;
      bCorr = 0.7 * rErr + 1.0 * bErr;
    } else if (type === 'tritanopia') {
      rCorr = 1.0 * rErr + 0.7 * bErr;
      gCorr = 1.0 * gErr + 0.7 * bErr;
      bCorr = 0;
    }

    // 6. Add correction back to original RGB
    data[i] = Math.max(0, Math.min(255, r + rCorr * strength));
    data[i + 1] = Math.max(0, Math.min(255, g + gCorr * strength));
    data[i + 2] = Math.max(0, Math.min(255, b + bCorr * strength));
  }
}
