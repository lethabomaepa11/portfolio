<script>
	import { Moon, Sun } from 'lucide-svelte';
	import { toggleMode } from 'mode-watcher';
</script>

<button data-part="modetoggle-theme-toggle" type="button" class="theme-toggle" onclick={toggleMode} aria-label="Toggle colour theme">
	<Sun class="theme-toggle__sun" size={18} aria-hidden="true" />
	<Moon class="theme-toggle__moon" size={18} aria-hidden="true" />
</button>
