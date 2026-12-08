<script>
	let { block, canvas = false, children } = $props();
</script>

{#if block.hidden}
	{#if canvas}<div class="hidden-placeholder" data-portfolio-block={block.id}>Hidden section. Select it in Layers to restore.</div>{/if}
{:else if canvas || (block.surface && block.surface !== 'none') || (block.spacing && block.spacing !== 'none')}
	<div
		class="portfolio-block-frame"
		class:muted-surface={block.surface === 'muted'}
		class:bordered-surface={block.surface === 'bordered'}
		class:small-space={block.spacing === 'small'}
		class:large-space={block.spacing === 'large'}
		data-portfolio-block={canvas ? block.id : undefined}
		data-portfolio-block-type={canvas ? block.type : undefined}
	>
		{@render children()}
	</div>
{:else}
	{@render children()}
{/if}

<style>
	.hidden-placeholder { padding: 1rem; border: 1px dashed currentColor; border-radius: .5rem; font-size: .85rem; opacity: .75; }
	.portfolio-block-frame {
		min-width: 0;
	}
	.small-space {
		margin-block-start: 1rem;
	}
	.large-space {
		margin-block-start: clamp(1.75rem, 4vw, 3rem);
	}
	.muted-surface,
	.bordered-surface {
		border-radius: 0.8rem;
		padding-inline: clamp(0.8rem, 3vw, 1.5rem);
	}
	.muted-surface {
		background: hsl(var(--muted));
	}
	.bordered-surface {
		border: 1px solid hsl(var(--border));
	}
</style>
