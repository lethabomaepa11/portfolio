import { createCharacter } from './character.js';
import { growthForChapter } from './growth.js';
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
	MeshStandardMaterial,
	OrthographicCamera,
	ShadowMaterial,
	PCFSoftShadowMap,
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
	ship: { x: 0.09, y: 1.22, arc: 0.35, zoom: 1.17 },
	next: { x: 0.26, y: 1.22, arc: 0.22, zoom: 1.05 }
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
	renderer.toneMappingExposure = 1.05;

	const scene = new Scene();
	const camera = new OrthographicCamera(-2.0, 2.0, 1.65, -1.65, 0.1, 40);
	const motion = visitMotion(seed);
	const { persona } = motion;
	const stage = new Group();
	scene.add(stage);
	scene.add(new AmbientLight(0x93acfe, 0.85), new HemisphereLight(0xaac4ff, 0x39293e, 2.2));
	const keyLight = new DirectionalLight(0xffe9d2, 3.4);
	keyLight.position.set(-2, 4, 5);
	keyLight.castShadow = true;
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = PCFSoftShadowMap;
	keyLight.shadow.mapSize.set(1024, 1024);
	scene.add(keyLight);
	const rim = new PointLight(0xffe5c5, 3, 12, 2);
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
	[box, sphere, cylinder, capsule, torus, ground].forEach((geo) => allGeometry.add(geo));
	function put(parent, geometry, mat, x, y, z, a = 1, b = a, c = a) {
		const mesh = new Mesh(geometry, mat);
		mesh.position.set(x, y, z);
		mesh.scale.set(a, b, c);
		mesh.castShadow = true;
		mesh.receiveShadow = true;
		parent.add(mesh);
		return mesh;
	}
	const dark = surface(0x262b30, { roughness: 0.85 });
	const slate = surface(0x8b7d6d, { roughness: 0.8 });
	const suit = surface(persona.suit);
	const white = surface(0xd8eafa);
	const ink = surface(0x13172b);
	const skin = surface(0x905237, { roughness: 0.72 });
	const hair = surface(0x201e2c);
	const accent = surface(persona.accent, { emissive: persona.accent, emissiveIntensity: 0.03 });
	const floorMaterial = new ShadowMaterial({ opacity: 0.22 });
	materials.add(floorMaterial);
	const floor = put(stage, ground, floorMaterial, 0, 0.262, 0, 5, 5, 1);
	floor.rotation.x = -Math.PI / 2;
	floor.castShadow = false;

	function figure(theme, primary = false) {
		return createCharacter({
			put,
			sphere,
			capsule,
			box,
			skin: primary ? skin : surface(0xbda084),
			hair: primary ? hair : surface(0x524f49),
			ink,
			cloth: theme,
			shoes: dark,
			eyeWhite: surface(0xc6b9a4),
			lips: surface(0x75433c),
			geometry: allGeometry
		});
	}

	const hero = figure(suit, true);
	const partner = figure(surface(0x796f65));
	stage.add(hero.f, partner.f);
	partner.f.position.set(-1.37, 0.27, -0.7);
	partner.f.scale.setScalar(0.8);

	const desktop = new Group();
	desktop.position.set(0.8, 0.265, -0.25);
	stage.add(desktop);
	put(desktop, box, slate, 0, 0.95, 0, 1.42, 0.09, 0.69);
	for (const x of [-0.59, 0.59])
		for (const z of [-0.24, 0.24]) {
			put(desktop, box, dark, x, 0.463, z, 0.085, 0.93, 0.085);
		}

	const laptopAnchor = new Group();
	laptopAnchor.position.set(-0.31, 1.003, 0.14);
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

	const handheld = put(hero.f, box, dark, 0, 1.34, 0.37, 0.113, 0.19, 0.025);
	put(handheld, box, displayMat, 0, 0, 0.52, 0.78, 0.85, 0.03);
	const headphones = new Group();
	put(headphones, torus, accent, 0, 0.04, 0, 0.29);
	put(headphones, box, dark, -0.29, -0.08, 0.01, 0.13, 0.24, 0.125);
	put(headphones, box, dark, 0.29, -0.08, 0.01, 0.13, 0.24, 0.125);
	headphones.position.set(0, 0.09, 0);
	headphones.scale.setScalar(0.53);
	hero.head.add(headphones);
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
		put(server, box, dark, 1.42, 0.32 + i * 0.14, 0.47, 0.33, 0.117, 0.38);
		leds.push(put(server, box, accent, 1.51, 0.35 + i * 0.14, 0.664, 0.057, 0.017, 0.012));
	}
	const cap = new Group();
	hero.head.add(cap);
	cap.position.set(0, 0.26, 0);
	cap.scale.setScalar(0.55);
	put(cap, box, dark, 0, 0, 0, 0.64, 0.053, 0.64);
	put(cap, cylinder, dark, 0, -0.074, 0, 0.19, 0.15, 0.19);
	const tassel = put(cap, box, accent, 0.31, -0.105, 0.26, 0.018, 0.22, 0.022);
	const diploma = new Group();
	diploma.position.set(0.71, 0.93, 0);
	hero.arms[0].hand.add(diploma);
	diploma.position.set(0, -0.07, 0.07);
	diploma.scale.setScalar(0.55);
	put(diploma, cylinder, white, 0, 0, 0, 0.109, 0.71, 0.109).rotation.z = Math.PI / 2;
	put(diploma, cylinder, accent, 0, 0, 0, 0.117, 0.093, 0.117).rotation.z = Math.PI / 2;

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

	let shownYaw = 0.15;
	let shownMaturity = 0;
	let shownHeight = 0.88;
	const skinTone = new Color(0x905237);
	const earlyCloth = new Color(0x70827c),
		lateCloth = new Color(0x171d24);
	function pose(t, dt) {
		const growth = growthForChapter(key);
		const blend = 1 - Math.exp(-dt * 4);
		shownMaturity = MathUtils.lerp(shownMaturity, growth.maturity, blend);
		shownHeight = MathUtils.lerp(shownHeight, growth.height, blend);
		suit.color.copy(earlyCloth).lerp(lateCloth, shownMaturity);
		skin.color.copy(skinTone);
		const phoneBeat = action === 'phone',
			diplomaBeat = action === 'graduate',
			ending = action === 'next';
		const talk = ['mentor', 'team'].includes(action);
		const coding = ['study', 'request', 'build', 'server', 'ship', 'music'].includes(action);
		const age = shownMaturity;
		const breath = Math.sin(t * 1.65) * 0.003;
		const clock = t * growth.pace;
		const working = coding && clock % 7 < 4.9 - age * 1.4;
		const stride = ending ? MathUtils.smoothstep(t, 3.8, 5.3) : 0;
		const yaw = ending
			? MathUtils.lerp(1.2, 0.6, MathUtils.smoothstep(t, 1.7, 3.4))
			: talk
				? -0.34
				: phoneBeat
					? 0.15
					: 1.3;
		hero.f.scale.setScalar(shownHeight);
		hero.f.position.set(
			-0.61 + Math.sin(yaw) * stride * 0.2,
			0.275,
			0.16 + Math.cos(yaw) * stride * 0.2
		);
		shownYaw = MathUtils.lerp(shownYaw, yaw, blend);
		hero.f.rotation.y = shownYaw;
		hero.head.scale.setScalar(0.9 - age * 0.08);
		hero.head.rotation.set(
			phoneBeat ? 0.32 : coding ? 0.09 : talk ? 0.015 : 0,
			ending
				? -0.48 * (1 - MathUtils.smoothstep(t, 0.8, 2.1))
				: talk
					? -0.18 + Math.sin(t * 0.7) * 0.055
					: 0,
			phoneBeat ? -0.025 : 0
		);
		hero.chest.scale.y = 1 + breath;
		hero.body.rotation.set(0, 0, 0);
		hero.head.position.y = 1.78 + breath;
		for (const { shoulder } of hero.arms) shoulder.position.y = 1.55 - (coding ? 0.055 : 0);
		for (let i = 0; i < 2; i++) {
			const side = i === 0 ? -1 : 1;
			const step = i === 1 ? stride : 0;
			hero.plant(
				i,
				new Vector3(
					side * 0.105,
					0.08 + Math.sin(step * Math.PI) * 0.065,
					step * 0.4 - stride * 0.2
				)
			);
			const rest = new Vector3(side * 0.235, 1.0, 0.045);
			let target = rest;
			if (phoneBeat) target = new Vector3(side * 0.075, 1.34, 0.35);
			else if (diplomaBeat) target = new Vector3(side * 0.19, 1.1, 0.27);
			else if (talk) {
				// Listen first, then make one small explanatory gesture.
				const gesture =
					MathUtils.smoothstep(t % 8, 2.8, 3.4) * (1 - MathUtils.smoothstep(t % 8, 5, 5.7));
				target = new Vector3(
					side * (0.23 + gesture * 0.06),
					1.02 + gesture * (i === 1 ? 0.25 : 0.09),
					0.1 + gesture * 0.22
				);
			} else if (coding) {
				const typing = working ? Math.sin(clock * 5 + i * 1.9) * growth.gesture * 0.2 : 0;
				const world = new Vector3(-0.2, 1.29 + typing, 0.14 + side * 0.08);
				hero.f.updateMatrixWorld(true);
				target = hero.f.worldToLocal(world);
			}
			hero.reach(i, target, blend);
		}
		desktop.visible = !phoneBeat && !diplomaBeat && !ending;
		desktop.position.set(0, 0.265, 0.45);
		desktop.rotation.y = -Math.PI / 2;
		desktop.scale.setScalar(1);
		handheld.visible = phoneBeat;
		handheld.rotation.set(-0.22, 0, 0);
		books.visible = action === 'study' || action === 'team';
		headphones.visible = action === 'music';
		server.visible = ['request', 'server', 'ship'].includes(action);
		partner.f.visible = ['team', 'build', 'mentor', 'ship'].includes(action);
		partner.f.position.set(-1.35, 0.275, -0.52);
		partner.f.scale.setScalar(0.95);
		partner.f.rotation.y = 0.65;
		partner.head.rotation.set(0.025 + Math.sin(t * 0.8) * 0.018, 0.1, 0);
		for (let i = 0; i < 2; i++) {
			partner.plant(i, new Vector3(i === 0 ? -0.105 : 0.105, 0.08, 0));
			partner.reach(i, new Vector3(i === 0 ? -0.22 : 0.22, 1.02, 0.08));
		}
		cap.visible = diploma.visible = diplomaBeat;
		tassel.rotation.z = Math.sin(t * 1.4) * 0.018;
		for (let i = 0; i < leds.length; i++) leds[i].scale.x = 0.066 + Math.sin(t * 0.8 + i) * 0.005;
	}

	let snapshot = null;
	const lookAt = new Vector3(shots.phone.x, shots.phone.y, 0);
	let shotArc = shots.phone.arc;
	let shotZoom = shots.phone.zoom;
	function render(at) {
		frameId = 0;
		if (!enabled || destroyed) return;
		const dt = stamp ? Math.min((at - stamp) / 1000, 0.06) : 1 / 60;
		if (stamp) timeline += dt;
		stamp = at;
		const t = timeline - chapterStart;
		const beat = shots[action] ?? shots.study;
		const travel = 1 - Math.exp(-dt * 5.2);
		readProgress = MathUtils.lerp(readProgress, targetProgress, travel);
		lookAt.x = MathUtils.lerp(lookAt.x, beat.x, travel);
		lookAt.y = MathUtils.lerp(lookAt.y, beat.y, travel);
		shotZoom = MathUtils.lerp(shotZoom, beat.zoom, travel);
		shotArc = MathUtils.lerp(shotArc, beat.arc, travel);
		const arc =
			shotArc +
			(readProgress - 0.5) * 0.04 +
			Math.sin(timeline * 0.54 + motion.phase) * motion.orbit * motion.direction * 0.36;
		camera.position.set(lookAt.x + Math.sin(arc) * 8.0, 3.15, Math.cos(arc) * 8.0);
		camera.zoom = shotZoom;
		camera.updateProjectionMatrix();
		camera.lookAt(lookAt);
		drawScreen(t);
		pose(t, dt);
		renderer.render(scene, camera);
		if (snapshot) {
			snapshot(canvas.toDataURL('image/webp', 0.9));
			snapshot = null;
		}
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
		camera.left = -1.65 * aspect;
		camera.right = 1.65 * aspect;
		camera.updateProjectionMatrix();
		renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.55));
		renderer.setSize(width, height, false);
	}
	const sizes = new ResizeObserver(resize);
	sizes.observe(canvas);
	resize();

	return {
		change,
		capture() {
			return new Promise((resolve) => {
				snapshot = resolve;
			});
		},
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
			scene.traverse((node) => {
				if (node.isInstancedMesh) node.dispose();
			});
			textures.forEach((resource) => resource.dispose());
			materials.forEach((resource) => resource.dispose());
			allGeometry.forEach((resource) => resource.dispose());
			renderer.dispose();
		}
	};
}
