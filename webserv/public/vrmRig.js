// Used by both the desktop stage and the standalone web viewer.
const fingerSegments = {
    Thumb: ["Metacarpal", "Proximal", "Distal"],
    Index: ["Proximal", "Intermediate", "Distal"],
    Middle: ["Proximal", "Intermediate", "Distal"],
    Ring: ["Proximal", "Intermediate", "Distal"],
    Little: ["Proximal", "Intermediate", "Distal"],
};
const solverSegments = ["Proximal", "Intermediate", "Distal"];

// A degenerate landmark frame can produce NaN. Keep the previous rotation
// for that joint so the next valid frame can resume interpolation.
function validRotation(rotation) {
    return rotation && Number.isFinite(rotation.x) && Number.isFinite(rotation.y) && Number.isFinite(rotation.z);
}

export function applyHandRig(side, hand, pose, rotate) {
    if (!hand) return;
    const wrist = hand[side + "Wrist"];
    if (wrist) {
        const poseZ = pose?.[side + "Hand"]?.z;
        const rotation = { x: wrist.x, y: wrist.y, z: Number.isFinite(poseZ) ? poseZ : wrist.z };
        if (validRotation(rotation)) rotate(side + "Hand", rotation);
    }
    for (const finger of Object.keys(fingerSegments)) {
        const prefix = side + finger;
        for (let i = 0; i < solverSegments.length; i++) {
            const rotation = hand[prefix + solverSegments[i]];
            if (validRotation(rotation)) rotate(prefix + fingerSegments[finger][i], rotation);
        }
    }
}

export function prepareAnimatedVrm(scene) {
    scene.traverse(object => {
        // Bone motion can put clothing in view after its cached sphere was outside it.
        if (object.isSkinnedMesh) object.frustumCulled = false;
    });
}
