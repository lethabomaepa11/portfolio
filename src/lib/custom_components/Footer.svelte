<script>
	let { info } = $props();
	import { resolve } from '$app/paths';
	import { Github, Linkedin, Mail } from 'lucide-svelte';
</script>

<footer class="site-footer">
	<div class="site-footer__inner">
		<div>
			<a class="site-footer__name" href={resolve('/')}>{info.name}</a>
			<p>
				{info.headline}
			</p>
		</div>
		<nav aria-label="Social links">
			<a href={info.github} target="_blank" rel="noreferrer"><Github size={17} /> GitHub</a>
			<a href={info.linkedin} target="_blank" rel="noreferrer"><Linkedin size={17} /> LinkedIn</a>
			<a href="/contact"><Mail size={17} /> Contact</a>
		</nav>
	</div>
	<div class="site-footer__base">
		<p>&copy; {new Date().getFullYear()} {info.name}.</p>
		<p>{info.location}</p>
	</div>
</footer>
