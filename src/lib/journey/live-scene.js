import {
	AmbientLight,
	BoxGeometry,
	CanvasTexture,
	CapsuleGeometry,
	Color,
	CylinderGeometry,
	DirectionalLight,
	Group,
	HemisphereLight,
	MathUtils,
	Mesh,
	MeshBasicMaterial,
	MeshStandardMaterial,
	OrthographicCamera,
	PlaneGeometry,
	PointLight,
	Scene,
	SphereGeometry,
	TorusGeometry,
	Vector3,
	WebGLRenderer,
	SRGBColorSpace,
	ACESFilmicToneMapping
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import laptopUrl from '../../../tools/journey-art/kenney-laptop.glb?url&inline';
import { actionForChapter, visitMotion } from './motion.js';

const palette = {
	loopy: '#5cebe9',
	university: '#a2a9ff',
	'music-player': '#e2a5ff',
	'frontend-apis': '#65efd6',
	student: '#8d9fff',
	hackathons: '#ffc07f',
	mentoring: '#9ec1ff',
	backend: '#76dbff',
	degree: '#d39dff',
	graduate: '#75b7ff'
};

// Give each milestone one focal object and a different camera beat without replacing the page.
const shots = {
	phone: { x: -0.13, y: 1.12, arc: 0.22, zoom: 1.24 },
	study: { x: 0.08, y: 1.14, arc: 0.32, zoom: 1.16 },
	music: { x: 0.14, y: 1.28, arc: 0.28, zoom: 1.2 },
	request: { x: 0.18, y: 1.2, arc: 0.43, zoom: 1.14 },
	team: { x: 0.06, y: 1.19, arc: 0.31, zoom: 1.15 },
	build: { x: -0.11, y: 1.17, arc: 0.24, zoom: 1.08 },
	mentor: { x: -0.14, y: 1.2, arc: 0.13, zoom: 1.13 },
	server: { x: 0.22, y: 1.17, arc: 0.43, zoom: 1.14 },
	graduate: { x: -0.06, y: 1.27, arc: 0.19, zoom: 1.2 },
	ship: { x: 0.09, y: 1.22, arc: 0.35, zoom: 1.17 }
};

export function mountJourney(canvas, seed, onReady) {
	const renderer = new WebGLRenderer({
		canvas,
		antialias: true,
		alpha: true,
		powerPreference: 'low-power'
	});
	renderer.setClearColor(0x000000, 0);
	renderer.outputColorSpace = SRGBColorSpace;
	renderer.toneMapping = ACESFilmicToneMapping;
	renderer.toneMappingExposure = 1.42;

	const scene = new Scene();
	const camera = new OrthographicCamera(-2.8, 2.8, 2.45, -2.45, 0.1, 40);
	const motion = visitMotion(seed);
	const { persona, detail } = motion;
	const stage = new Group();
	scene.add(stage);
	scene.add(new AmbientLight(0x93acfe, 0.85), new HemisphereLight(0xaac4ff, 0x39293e, 2.2));
	const keyLight = new DirectionalLight(0xffe9d2, 3.4);
	keyLight.position.set(-2, 4, 5);
	scene.add(keyLight);
	const rim = new PointLight(persona.accent, 23, 12, 2);
	rim.position.set(1.9, 2.5, -2.4);
	scene.add(rim);

	const allGeometry = new Set();
	const materials = new Set();
	const textures = new Set();
	function surface(color, props = {}) {
		const mat = new MeshStandardMaterial({ color, roughness: 0.55, ...props });
		materials.add(mat);
		return mat;
	}
	const box = new BoxGeometry(1, 1, 1);
	const sphere = new SphereGeometry(1, 18, 12);
	const cylinder = new CylinderGeometry(1, 1, 1, 52);
	const capsule = new CapsuleGeometry(0.5, 0.58, 5, 12);
	const torus = new TorusGeometry(1, 0.025, 10, 64);
	const ground = new PlaneGeometry(2, 2);
	const orbitArc = new TorusGeometry(1, 0.01, 7, 42, Math.PI * 0.6);
	[box, sphere, cylinder, capsule, torus, ground, orbitArc].forEach((geo) => allGeometry.add(geo));
	function put(parent, geometry, mat, x, y, z, a = 1, b = a, c = a) {
		const mesh = new Mesh(geometry, mat);
		mesh.position.set(x, y, z);
		mesh.scale.set(a, b, c);
		parent.add(mesh);
		return mesh;
	}
	const dark = surface(0x1c253d, { metalness: 0.35 });
	const slate = surface(0x364a74, { metalness: 0.27 });
	const suit = surface(persona.suit);
	const white = surface(0xd8eafa);
	const ink = surface(0x13172b);
	const skin = surface(0xaf7354, { roughness: 0.72 });
	const hair = surface(0x201e2c);
	const accent = surface(persona.accent, { emissive: persona.accent, emissiveIntensity: 1.05 });
	const energy = surface(persona.accent, {
		emissive: persona.accent,
		emissiveIntensity: 0.9,
		transparent: true,
		opacity: 0.64
	});
	const contactMap = document.createElement('canvas');
	contactMap.width = contactMap.height = 96;
	const contactPaint = contactMap.getContext('2d');
	if (contactPaint) {
		const feather = contactPaint.createRadialGradient(48, 48, 1, 48, 48, 48);
		feather.addColorStop(0, 'rgba(14, 25, 49, 0.52)');
		feather.addColorStop(0.35, 'rgba(14, 25, 49, 0.24)');
		feather.addColorStop(1, 'rgba(14, 25, 49, 0)');
		contactPaint.fillStyle = feather;
		contactPaint.fillRect(0, 0, 96, 96);
	}
	const contactTexture = new CanvasTexture(contactMap);
	contactTexture.colorSpace = SRGBColorSpace;
	textures.add(contactTexture);
	const shadow = new MeshBasicMaterial({
		map: contactTexture,
		transparent: true,
		depthWrite: false,
		toneMapped: false
	});
	materials.add(shadow);
	const contactLeft = put(stage, ground, shadow, -0.6, 0.269, 0.16, 0.53, 0.4, 1);
	contactLeft.rotation.x = -Math.PI / 2;
	const contactRight = put(stage, ground, shadow, 0.78, 0.268, -0.04, 0.65, 0.42, 1);
	contactRight.rotation.x = -Math.PI / 2;

	const trail = new MeshBasicMaterial({
		color: persona.accent,
		opacity: 0.42,
		transparent: true,
		depthWrite: false,
		toneMapped: false
	});
	materials.add(trail);
	const circuit = new Group();
	circuit.position.y = 0.29;
	stage.add(circuit);
	for (const [span, radius, heading] of [
		[0, 1.5, 0.48],
		[1, 1.71, 3.78]
	]) {
		const rail = put(circuit, orbitArc, trail, 0, span * 0.01, 0, radius);
		rail.rotation.set(-Math.PI / 2, 0, heading);
	}
	for (let i = 0; i < 8; i++) {
		const a = (i / 8) * Math.PI * 2;
		put(
			circuit,
			box,
			trail,
			1.76 * Math.sin(a),
			0,
			1.76 * Math.cos(a),
			0.014,
			0.01,
			0.069
		).rotation.y = a;
	}

	function figure(theme, primary = false) {
		const f = new Group();
		const head = new Group();
		const body = new Group();
		const cape = new Group();
		head.position.set(0, 1.52, 0);
		f.add(head, body, cape);
		put(head, sphere, skin, 0, 0.13, 0.015, 0.265, 0.31, 0.222);
		put(head, sphere, hair, 0, 0.28, -0.03, 0.267, 0.194, 0.217);
		for (const side of [-1, 1]) {
			put(head, sphere, skin, side * 0.241, 0.119, 0.018, 0.053, 0.068, 0.052);
			put(head, sphere, ink, side * 0.086, 0.16, 0.221, 0.02, 0.029, 0.013);
		}
		put(head, sphere, skin, 0, 0.095, 0.235, 0.047, 0.038, 0.034);
		put(body, capsule, theme, 0, 1.045, 0, 0.66, 0.54, 0.43);
		put(body, box, primary ? accent : slate, 0, 0.86, 0.196, 0.45, 0.047, 0.031);
		put(body, cylinder, skin, 0, 1.415, 0, 0.091, 0.21, 0.094);
		if (primary && persona.id === 'ninja') {
			put(head, sphere, theme, 0, 0.056, 0.164, 0.257, 0.125, 0.101);
			put(head, box, accent, 0, 0.244, 0.193, 0.438, 0.028, 0.035);
			cape.position.set(0.2, 1.76, -0.14);
			put(cape, box, accent, 0.17, -0.03, -0.13, 0.32, 0.07, 0.02).rotation.z = -0.25;
			put(cape, box, accent, 0.17, -0.11, -0.1, 0.34, 0.043, 0.02).rotation.z = -0.69;
		} else if (primary && persona.id === 'spark') {
			const spike = new CylinderGeometry(0, 0.11, 0.3, 7);
			allGeometry.add(spike);
			for (let i = 0; i < 5; i++) {
				const s = put(
					head,
					spike,
					hair,
					(i - 2) * 0.073,
					0.44 + (2 - Math.abs(i - 2)) * 0.026,
					-0.048 + i * 0.012
				);
				s.rotation.set(-0.24, 0, (2 - i) * 0.17);
			}
			put(body, box, accent, 0, 1.12, 0.21, 0.04, 0.21, 0.023).rotation.z = -0.35;
		} else if (primary) {
			put(head, box, accent, 0, 0.175, 0.216, 0.46, 0.073, 0.056);
			put(head, box, ink, 0, 0.178, 0.249, 0.35, 0.034, 0.023);
		}
		const arms = [],
			legs = [];
		for (const side of [-1, 1]) {
			const shoulder = new Group();
			shoulder.position.set(side * 0.295, 1.31, 0);
			shoulder.rotation.z = side * 0.14;
			put(shoulder, capsule, theme, 0, -0.14, 0, 0.198, 0.195, 0.198);
			const elbow = new Group();
			elbow.position.y = -0.295;
			put(elbow, capsule, theme, 0, -0.101, 0, 0.168, 0.164, 0.168);
			put(elbow, sphere, skin, 0, -0.239, 0.006, 0.087, 0.084, 0.085);
			shoulder.add(elbow);
			body.add(shoulder);
			arms.push({ shoulder, elbow, side });
			const leg = new Group();
			leg.position.set(side * 0.163, 0.776, 0);
			put(leg, capsule, ink, 0, -0.295, 0, 0.25, 0.39, 0.25);
			put(leg, sphere, white, 0, -0.676, 0.065, 0.141, 0.095, 0.197);
			body.add(leg);
			legs.push(leg);
		}
		return { f, head, body, cape, arms, legs };
	}
	const hero = figure(suit, true);
	const partner = figure(surface(0x7d51a3));
	stage.add(hero.f, partner.f);
	partner.f.position.set(-1.37, 0.27, -0.7);
	partner.f.scale.setScalar(0.8);

	const desktop = new Group();
	desktop.position.set(0.8, 0.265, -0.25);
	stage.add(desktop);
	put(desktop, box, slate, 0, 0.65, 0, 1.42, 0.09, 0.69);
	for (const x of [-0.59, 0.59])
		for (const z of [-0.24, 0.24]) {
			put(desktop, box, dark, x, 0.313, z, 0.085, 0.63, 0.085);
		}
	put(desktop, box, dark, 0, 0.77, -0.1, 0.085, 0.21, 0.1);
	put(desktop, box, dark, 0, 0.692, -0.09, 0.4, 0.025, 0.25);

	const laptopAnchor = new Group();
	laptopAnchor.position.set(-0.31, 0.703, 0.14);
	laptopAnchor.rotation.y = 0.19;
	desktop.add(laptopAnchor);
	let destroyed = false;
	function disposeModel(model) {
		model.traverse((child) => {
			child.geometry?.dispose();
			const mats = !child.material
				? []
				: Array.isArray(child.material)
					? child.material
					: [child.material];
			for (const mat of mats) {
				for (const value of Object.values(mat)) if (value?.isTexture) value.dispose();
				mat.dispose();
			}
		});
	}
	new GLTFLoader()
		.loadAsync(laptopUrl)
		.then(({ scene: model }) => {
			if (destroyed) return disposeModel(model);
			model.scale.setScalar(0.77);
			laptopAnchor.add(model);
		})
		.catch(() => {
			/* The stage retains its main screen if the optional mesh cannot load. */
		});

	const screen = document.createElement('canvas');
	screen.width = 512;
	screen.height = 288;
	const ctx = screen.getContext('2d', { alpha: false });
	const screenTex = new CanvasTexture(screen);
	screenTex.colorSpace = SRGBColorSpace;
	screenTex.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
	textures.add(screenTex);
	const displayMat = surface(0xffffff, {
		map: screenTex,
		emissiveMap: screenTex,
		emissive: 0x9abbff,
		emissiveIntensity: 0.55
	});
	put(desktop, box, dark, 0, 1.05, -0.08, 1.3, 0.69, 0.105);
	put(desktop, box, displayMat, 0, 1.055, -0.021, 1.19, 0.59, 0.012);

	const phone = new Group();
	stage.add(phone);
	phone.position.set(0.62, 1.11, -0.02);
	put(phone, box, dark, 0, 0, 0, 0.74, 1.3, 0.085);
	put(phone, box, displayMat, 0, 0.018, 0.048, 0.64, 1.16, 0.014);
	put(phone, box, slate, 0, 0.57, 0.062, 0.18, 0.027, 0.014);
	const handheld = put(hero.f, box, accent, 0.1, 1.2, 0.44, 0.124, 0.23, 0.07);
	const headphones = new Group();
	put(headphones, torus, accent, 0, 0.04, 0, 0.29);
	put(headphones, box, dark, -0.29, -0.08, 0.01, 0.13, 0.24, 0.125);
	put(headphones, box, dark, 0.29, -0.08, 0.01, 0.13, 0.24, 0.125);
	headphones.position.set(0.88, 1.78, 0.13);
	stage.add(headphones);
	const books = new Group();
	stage.add(books);
	for (let i = 0; i < 3; i++) {
		put(
			books,
			box,
			[dark, white, accent][i],
			0.8,
			0.31 + i * 0.084,
			0.69,
			0.49 - i * 0.05,
			0.076,
			0.33
		).rotation.y = (i - 1) * 0.28;
	}
	const server = new Group();
	const leds = [];
	stage.add(server);
	for (let i = 0; i < 3; i++) {
		put(server, box, dark, 1.42, 0.35 + i * 0.14, 0.47, 0.33, 0.117, 0.38);
		leds.push(put(server, box, accent, 1.51, 0.35 + i * 0.14, 0.664, 0.057, 0.017, 0.012));
	}
	const cap = new Group();
	stage.add(cap);
	put(cap, box, dark, 0, 0, 0, 0.64, 0.053, 0.64);
	put(cap, cylinder, dark, 0, -0.074, 0, 0.19, 0.15, 0.19);
	const tassel = put(cap, box, accent, 0.31, -0.105, 0.26, 0.018, 0.22, 0.022);
	const diploma = new Group();
	diploma.position.set(0.71, 0.93, 0);
	stage.add(diploma);
	put(diploma, cylinder, white, 0, 0, 0, 0.109, 0.71, 0.109).rotation.z = Math.PI / 2;
	put(diploma, cylinder, accent, 0, 0, 0, 0.117, 0.093, 0.117).rotation.z = Math.PI / 2;

	const sparks = [];
	for (let i = 0; i < 13; i++) {
		const size = 0.01 + detail() * 0.013;
		sparks.push({
			mesh: put(stage, sphere, energy, 0, 0, 0, size),
			angle: detail() * Math.PI * 2,
			drift: detail() * 0.63 + 0.47,
			radius: detail() * 1.87 + 0.37,
			height: detail() * 1.63 + 0.3
		});
	}

	let key = '';
	let action = 'phone';
	let details = '';
	let label = '';
	let readProgress = 0;
	let targetProgress = 0;
	let chapterStart = 0;
	let lastDrawn = -1;
	let timeline = 0;
	let stamp = 0;
	let frameId = 0;
	let enabled = false;
	let ready = false;

	function change({ chapter, title, subtitle, progress }) {
		targetProgress = MathUtils.clamp(progress, 0, 1);
		if (chapter === key && title === label && subtitle === details) return;
		key = chapter;
		action = actionForChapter(chapter);
		label = title;
		details = subtitle;
		chapterStart = timeline;
		lastDrawn = -1;
		const light = new Color(palette[key] ?? palette.university);
		accent.color.copy(light).lerp(new Color(persona.accent), 0.27);
		accent.emissive.copy(accent.color);
		energy.color.copy(accent.color);
		energy.emissive.copy(energy.color);
		rim.color.copy(accent.color);
		trail.color.copy(accent.color).lerp(new Color(0x5b75ad), 0.48);
	}

	function drawScreen(t) {
		const step = Math.floor(t * 9);
		if (!ctx || step === lastDrawn) return;
		lastDrawn = step;
		ctx.fillStyle = '#0d1730';
		ctx.fillRect(0, 0, 512, 288);
		ctx.fillStyle = '#273855';
		ctx.fillRect(0, 0, 512, 32);
		ctx.fillStyle = '#ff8c8a';
		ctx.fillRect(20, 13, 7, 7);
		ctx.fillStyle = '#ffc577';
		ctx.fillRect(36, 13, 7, 7);
		const neon = palette[key] ?? palette.university;
		ctx.fillStyle = neon;
		ctx.fillRect(52, 13, 7, 7);
		ctx.font = '700 35px monospace';
		ctx.fillText(label.toUpperCase(), 26, 100, 455);
		ctx.fillStyle = '#d9e8ff';
		ctx.font = '600 21px monospace';
		ctx.fillText(details, 27, 137, 455);
		ctx.fillStyle = neon;
		for (let i = 0; i < 12; i++) {
			const amp = Math.abs(Math.sin(t * (2.1 + i * 0.18) + i * 0.87 + motion.phase));
			const v = action === 'music' ? 12 + amp * 63 : (8 + amp * 12) * (i <= step % 13 ? 1 : 0.28);
			ctx.fillRect(29 + i * 38, 239 - v, 24, v);
		}
		ctx.fillStyle = '#6d89b1';
		ctx.fillRect(26, 255, 460, 2);
		screenTex.needsUpdate = true;
	}

	function pose(t, entering) {
		const isPhone = action === 'phone';
		const diplomaBeat = action === 'graduate';
		const duo = ['team', 'build', 'mentor'].includes(action);
		const talk = ['mentor', 'team'].includes(action);
		const coding = ['study', 'request', 'build', 'server', 'ship'].includes(action);
		const party = action === 'music' || diplomaBeat;
		const power = persona.id === 'spark' ? Math.pow(Math.max(0, Math.sin(t * 1.07)), 8) : 0;
		const reflex = persona.id === 'ninja' ? Math.sin(t * 1.85) * 0.16 : 0;
		desktop.visible = !isPhone && !diplomaBeat;
		phone.visible = handheld.visible = isPhone;
		books.visible = action === 'study' || action === 'team';
		headphones.visible = action === 'music';
		server.visible = ['request', 'server', 'ship'].includes(action);
		partner.f.visible = duo;
		cap.visible = diploma.visible = diplomaBeat;

		const bob = Math.sin(t * (party ? 5.1 : 2.48));
		const drift = Math.sin(t * 1.8) * (party ? 0.1 : 0.035);
		const scale = isPhone ? 0.91 : ['study', 'music'].includes(action) ? 0.98 : 1.04;
		hero.f.scale.setScalar(scale);
		hero.f.position.set(
			-0.59 - entering * 0.58 + drift,
			0.275 + Math.max(0, bob) * (party ? 0.075 : 0.018) + power * 0.095,
			0.16 + entering * 0.17
		);
		hero.f.rotation.y = 0.41 + reflex + Math.sin(t * 1.18) * 0.12 + power * motion.direction * 0.34;
		hero.head.rotation.set(
			isPhone ? 0.17 + bob * 0.052 : -bob * 0.08,
			talk ? -0.39 + Math.sin(t * 1.8) * 0.21 : Math.sin(t * 1.4) * 0.13,
			drift * 0.67
		);
		hero.cape.rotation.y = Math.sin(t * 4.7) * 0.35 + power * 0.35;
		hero.cape.rotation.z = bob * 0.2;
		hero.body.rotation.z = Math.sin(t * 1.83) * (party ? 0.13 : 0.035);
		for (let i = 0; i < hero.arms.length; i++) {
			const { side, shoulder, elbow } = hero.arms[i];
			const beat = Math.sin(t * (coding ? 9.3 : 3.7) + i * 1.83);
			shoulder.rotation.x = isPhone
				? -0.94 - beat * 0.065
				: coding
					? -0.82 - beat * 0.14
					: talk || party
						? -0.44 - beat * 0.36
						: -0.2 - beat * 0.14;
			shoulder.rotation.z = side * (0.2 + (party ? 0.22 + bob * 0.19 : 0.07) + power * 0.8);
			elbow.rotation.x = isPhone ? -0.77 + beat * 0.13 : -0.48 + beat * 0.32 - power * 0.32;
			hero.legs[i].rotation.x =
				Math.sin(t * (party ? 5 : 2.9) + i * Math.PI) * (party ? 0.16 : 0.039) +
				entering * Math.sin(t * 12 + i * 3.14) * 0.31;
		}
		handheld.rotation.set(-0.2 + bob * 0.09, 0.12, -0.24 + bob * 0.078);
		phone.rotation.y = -0.15 + Math.sin(t * 1.85) * 0.16;
		phone.position.y = 1.13 + Math.sin(t * 2.2) * 0.087 + entering * 0.27;
		phone.position.x = 0.64 + entering * 0.51;
		phone.scale.setScalar(1 - entering * 0.2);
		desktop.position.x = 0.8 + entering * 0.33;
		desktop.position.y = 0.265 - entering * 0.18;
		desktop.scale.setScalar(1 - entering * 0.13);
		contactLeft.position.x = hero.f.position.x;
		contactRight.position.x = isPhone ? phone.position.x : desktop.position.x;
		contactRight.visible = !diplomaBeat;
		partner.f.rotation.y = 0.64 + Math.sin(t * 1.73 + 1.1) * 0.26;
		partner.head.rotation.x = Math.sin(t * 4.8) * 0.09;
		partner.arms[1].shoulder.rotation.x = -0.55 - Math.sin(t * 3.1 + 1.2) * 0.4;
		partner.arms[1].elbow.rotation.x = -0.9 - bob * 0.18;
		partner.arms[0].shoulder.rotation.x = -0.36 - Math.sin(t * 2.6) * 0.24;
		headphones.rotation.set(0, t * 0.73 * motion.direction, -bob * 0.2);
		headphones.position.y = 1.68 + bob * 0.089;
		cap.position.set(
			hero.f.position.x,
			hero.f.position.y + 1.97 + Math.max(0, Math.sin(t * 1.8)) ** 5 * 0.25,
			hero.f.position.z - 0.024
		);
		cap.rotation.y = t * 0.95 * motion.direction;
		tassel.rotation.z = bob * 0.35;
		diploma.rotation.set(-0.17, t * 1.25 * motion.direction, 0.31 + bob * 0.17);
		diploma.position.y = 0.98 + bob * 0.14;
		for (let i = 0; i < leds.length; i++)
			leds[i].scale.x = 0.062 + Math.max(0, Math.sin(t * 6.4 + i)) * 0.063;
		for (const p of sparks) {
			const a = p.angle + t * p.drift * motion.direction * (party ? 1.43 : 0.7);
			const radius = p.radius + (power * motion.energy + entering) * 0.3;
			p.mesh.position.set(
				Math.cos(a) * radius,
				p.height + Math.sin(t * 2.2 + p.angle) * 0.2,
				Math.sin(a) * radius
			);
		}
		energy.opacity = 0.43 + persona.energy * (0.12 + power * 0.2);
		circuit.rotation.y = t * 0.1 * motion.direction + entering * motion.direction * 0.72;
		trail.opacity = 0.25 + entering * 0.28 + power * 0.1;
	}

	const lookAt = new Vector3(shots.phone.x, shots.phone.y, 0);
	let shotArc = shots.phone.arc;
	let shotZoom = shots.phone.zoom;
	function render(at) {
		frameId = 0;
		if (!enabled || destroyed) return;
		const dt = stamp ? Math.min((at - stamp) / 1000, 0.06) : 1 / 60;
		if (stamp) timeline += dt;
		stamp = at;
		const t = (timeline - chapterStart) * motion.pace * persona.speed + motion.phase;
		const entering = 1 - MathUtils.smoothstep(timeline - chapterStart, 0, 0.72);
		const beat = shots[action] ?? shots.study;
		const travel = 1 - Math.exp(-dt * 5.2);
		readProgress = MathUtils.lerp(readProgress, targetProgress, travel);
		lookAt.x = MathUtils.lerp(lookAt.x, beat.x, travel);
		lookAt.y = MathUtils.lerp(lookAt.y, beat.y, travel);
		shotZoom = MathUtils.lerp(shotZoom, beat.zoom, travel);
		shotArc = MathUtils.lerp(shotArc, beat.arc, travel);
		const arc =
			shotArc +
			(readProgress - 0.5) * 0.2 +
			Math.sin(timeline * 0.54 + motion.phase) * motion.orbit * motion.direction * 0.36;
		camera.position.set(
			lookAt.x + Math.sin(arc) * 8.0,
			3.58 + Math.sin(timeline * 0.38) * 0.12,
			Math.cos(arc) * 8.0
		);
		camera.zoom = shotZoom;
		camera.updateProjectionMatrix();
		camera.lookAt(lookAt);
		drawScreen(t);
		pose(t, entering);
		renderer.render(scene, camera);
		if (!ready) {
			ready = true;
			onReady();
		}
		frameId = requestAnimationFrame(render);
	}

	function resize() {
		const { width, height } = canvas.getBoundingClientRect();
		if (!width || !height) return;
		const aspect = width / height;
		camera.left = -2.26 * aspect;
		camera.right = 2.26 * aspect;
		camera.updateProjectionMatrix();
		renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.55));
		renderer.setSize(width, height, false);
	}
	const sizes = new ResizeObserver(resize);
	sizes.observe(canvas);
	resize();

	return {
		change,
		resume() {
			if (destroyed || enabled) return;
			enabled = true;
			stamp = 0;
			frameId = requestAnimationFrame(render);
		},
		pause() {
			enabled = false;
			cancelAnimationFrame(frameId);
		},
		dispose() {
			if (destroyed) return;
			destroyed = true;
			enabled = false;
			cancelAnimationFrame(frameId);
			sizes.disconnect();
			laptopAnchor.children.forEach(disposeModel);
			textures.forEach((resource) => resource.dispose());
			materials.forEach((resource) => resource.dispose());
			allGeometry.forEach((resource) => resource.dispose());
			renderer.dispose();
		}
	};
}
