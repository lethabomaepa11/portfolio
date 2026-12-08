import { Group, LatheGeometry, Vector2, Vector3, Quaternion, InstancedMesh, Matrix4 } from 'three';

const down = new Vector3(0, -1, 0);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// Two-segment joint solver. The pole selects the elbow/knee bend direction.
export function jointPosition(start, target, pole, upper, lower) {
	const delta = target.clone().sub(start);
	const distance = clamp(delta.length(), Math.abs(upper - lower) + 0.0001, upper + lower - 0.0001);
	const axis = delta.normalize();
	const along = (upper * upper - lower * lower + distance * distance) / (2 * distance);
	const bend = pole.clone().sub(axis.clone().multiplyScalar(pole.dot(axis)));
	if (bend.lengthSq() < 0.00001) bend.set(0, 0, 1).addScaledVector(axis, -axis.z);
	bend.normalize();
	return start
		.clone()
		.addScaledVector(axis, along)
		.addScaledVector(bend, Math.sqrt(Math.max(0, upper * upper - along * along)));
}
function aim(group, direction) {
	group.quaternion.setFromUnitVectors(down, direction.clone().normalize());
}
export function createCharacter({
	put,
	sphere,
	capsule,
	box,
	skin,
	hair,
	ink,
	cloth,
	shoes,
	eyeWhite,
	lips,
	geometry
}) {
	const root = new Group(),
		body = new Group(),
		head = new Group();
	root.add(body);
	head.position.set(0, 1.78, 0);
	body.add(head);
	// Narrow face, small eyes, ears and jaw use the same geometry in every chapter.

	// Reference-guided oval face, tapered jaw and close-cropped textured hair.
	put(head, sphere, skin, 0, 0.075, 0.004, 0.124, 0.18, 0.112);
	put(head, sphere, skin, 0, -0.019, 0.024, 0.091, 0.101, 0.096);
	put(head, sphere, hair, 0, 0.207, -0.026, 0.125, 0.084, 0.111);
	const curls = new InstancedMesh(sphere, hair, 112);
	const matrix = new Matrix4();
	for (let i = 0; i < 112; i++) {
		const radius = Math.sqrt((i + 0.5) / 112),
			angle = i * 2.3999632297;
		const x = Math.cos(angle) * radius * 0.125,
			z = Math.sin(angle) * radius * 0.111 - 0.026;
		const y = 0.208 + Math.sqrt(1 - radius * radius) * 0.081;
		matrix.compose(new Vector3(x, y, z), new Quaternion(), new Vector3(0.008, 0.009, 0.008));
		curls.setMatrixAt(i, matrix);
	}
	curls.instanceMatrix.needsUpdate = true;
	head.add(curls);
	for (const side of [-1, 1]) {
		put(head, sphere, skin, side * 0.126, 0.054, -0.005, 0.023, 0.041, 0.023);
		put(head, sphere, eyeWhite, side * 0.046, 0.08, 0.108, 0.022, 0.009, 0.006);
		put(head, sphere, ink, side * 0.046, 0.08, 0.114, 0.008, 0.008, 0.003);
		put(head, sphere, hair, side * 0.047, 0.107, 0.106, 0.027, 0.006, 0.006).rotation.z =
			side * -0.12;
		put(head, sphere, lips, side * 0.015, -0.013, 0.119, 0.02, 0.005, 0.005);
		put(head, sphere, hair, side * 0.018, -0.003, 0.117, 0.018, 0.0025, 0.003);
	}
	put(head, sphere, skin, 0, 0.045, 0.116, 0.02, 0.036, 0.026);
	put(head, sphere, lips, 0, -0.026, 0.117, 0.03, 0.007, 0.005);
	put(head, sphere, hair, 0, -0.067, 0.103, 0.028, 0.009, 0.003);
	put(body, sphere, skin, 0, 1.705, 0, 0.065, 0.11, 0.063);
	const torso = new LatheGeometry(
		[
			new Vector2(0.145, 0),
			new Vector2(0.165, 0.07),
			new Vector2(0.168, 0.2),
			new Vector2(0.215, 0.36),
			new Vector2(0.224, 0.43),
			new Vector2(0.18, 0.48),
			new Vector2(0.075, 0.52)
		],
		32
	);
	geometry.add(torso);
	const chest = put(body, torso, cloth, 0, 1.14, 0, 1, 1, 0.68);
	put(body, sphere, ink, 0, 1.09, 0, 0.174, 0.13, 0.117);
	// A small shirt collar keeps the face and clothing readable without costume effects.
	put(body, box, cloth, -0.045, 1.65, 0.05, 0.06, 0.08, 0.055).rotation.z = -0.25;
	put(body, box, cloth, 0.045, 1.65, 0.05, 0.06, 0.08, 0.055).rotation.z = 0.25;
	const arms = [],
		legs = [];
	for (const side of [-1, 1]) {
		const shoulder = new Group(),
			elbow = new Group(),
			hand = new Group();
		shoulder.position.set(side * 0.231, 1.57, 0);
		put(shoulder, sphere, cloth, 0, -0.015, 0, 0.076, 0.085, 0.075);
		put(shoulder, capsule, cloth, 0, -0.145, 0, 0.127, 0.19, 0.129);
		elbow.position.y = -0.31;
		put(elbow, sphere, skin, 0, 0, 0, 0.054, 0.057, 0.054);
		put(elbow, capsule, skin, 0, -0.118, 0, 0.088, 0.17, 0.088);
		hand.position.y = -0.285;
		put(hand, sphere, skin, 0, -0.035, 0.004, 0.045, 0.065, 0.021);
		for (let finger = 0; finger < 4; finger++)
			put(hand, capsule, skin, (finger - 1.5) * 0.018, -0.085, 0.008, 0.014, 0.037, 0.015);
		put(hand, capsule, skin, side * -0.048, -0.028, 0.014, 0.019, 0.033, 0.019).rotation.z =
			side * 0.5;
		elbow.add(hand);
		shoulder.add(elbow);
		body.add(shoulder);
		arms.push({ side, shoulder, elbow, hand });
		const hip = new Group(),
			knee = new Group(),
			ankle = new Group();
		hip.position.set(side * 0.105, 1.04, 0);
		put(hip, capsule, ink, 0, -0.21, 0, 0.173, 0.32, 0.175);
		knee.position.y = -0.49;
		put(knee, sphere, ink, 0, 0, 0, 0.071, 0.073, 0.071);
		put(knee, capsule, ink, 0, -0.199, 0, 0.123, 0.3, 0.129);
		ankle.position.y = -0.49;
		put(ankle, box, shoes, 0, -0.037, 0.052, 0.13, 0.095, 0.24);
		put(ankle, sphere, shoes, 0, -0.022, 0.142, 0.064, 0.043, 0.066);
		knee.add(ankle);
		hip.add(knee);
		body.add(hip);
		legs.push({ side, hip, knee, ankle });
	}
	function limb(first, second, origin, target, pole, a, b) {
		const joint = jointPosition(origin, target, pole, a, b);
		aim(first, joint.clone().sub(origin));
		const absolute = new Quaternion().setFromUnitVectors(
			down,
			target.clone().sub(joint).normalize()
		);
		second.quaternion.copy(first.quaternion).invert().multiply(absolute);
	}
	const targets = arms.map((arm) => new Vector3(arm.side * 0.23, 1.02, 0.1));
	return {
		f: root,
		body,
		head,
		chest,
		arms,
		legs,
		reach(index, target, blend = 1) {
			targets[index].lerp(target, blend);
			target = targets[index];
			const arm = arms[index];
			limb(
				arm.shoulder,
				arm.elbow,
				arm.shoulder.position,
				target,
				new Vector3(arm.side, 0, -0.65),
				0.31,
				0.285
			);
		},
		plant(index, target) {
			const leg = legs[index];
			limb(leg.hip, leg.knee, leg.hip.position, target, new Vector3(0, 0, 1), 0.49, 0.49);
			leg.ankle.quaternion.copy(leg.hip.quaternion).multiply(leg.knee.quaternion).invert();
		}
	};
}
