<script>
	let { info } = $props();
	import { resolve } from '$app/paths';
	import { Github, Linkedin, Mail } from 'lucide-svelte';
</script>

<footer data-part="footer-site-footer" class="site-footer">
	<div data-part="footer-site-footer--inner" class="site-footer__inner">
		<div data-part="footer-div">
			<a data-part="footer-site-footer--name" class="site-footer__name" href={resolve('/')}>{info.name}</a>
			<p data-part="footer-p">
				{info.headline}
			</p>
		</div>
		<nav data-part="footer-nav" aria-label="Social links">
			<a data-part="footer-a" href={info.github} target="_blank" rel="noreferrer"><Github size={17} /> GitHub</a>
			<a data-part="footer-a-2" href={info.linkedin} target="_blank" rel="noreferrer"><Linkedin size={17} /> LinkedIn</a>
			<a data-part="footer-a-3" href="/contact"><Mail size={17} /> Contact</a>
		</nav>
	</div>
	<div data-part="footer-site-footer--base" class="site-footer__base">
		<p data-part="footer-p-2">&copy; {new Date().getFullYear()} {info.name}.</p>
		<p data-part="footer-p-3">{info.location}</p>
	</div>
</footer>
