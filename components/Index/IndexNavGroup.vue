<template>
	<section
		v-if="currentTabData"
		:id="`nav_group_${groupData.group_name}`"
		class="index-nav-group"
		:aria-labelledby="`nav-title-${idx}`"
	>
		<header class="resource-heading">
			<h2 :id="`nav-title-${idx}`">
				<IconsAppIcon
					class="resource-heading-icon"
					:name="getNavGroupIcon(groupData.group_name)"
					:size="26"
				/>
				<span>{{ groupData.group_name }}</span>
			</h2>
			<div v-if="groupData.tab_list.length > 1" ref="tabsElement" class="resource-tabs" role="group" :aria-label="groupData.group_name">
				<button
					v-for="tab in groupData.tab_list"
					:key="tab.tab_name"
					type="button"
					class="resource-tab"
					:aria-pressed="currentTabData.tab_name === tab.tab_name"
					:aria-controls="`nav-resources-${idx}`"
					@click="emit('selectTab', tab.tab_name)"
				>
					<span v-if="currentTabData.tab_name === tab.tab_name" class="site-glass-indicator" aria-hidden="true" />
					{{ tab.tab_name }}
				</button>
			</div>
			<a
				v-if="currentTabData.upper_right_corner"
				class="resource-featured"
				:href="currentTabData.upper_right_corner.url"
				target="_blank"
				rel="noopener"
			>
				{{ currentTabData.upper_right_corner.title }}
			</a>
		</header>

		<div :id="`nav-resources-${idx}`" :key="currentTabData.tab_name" class="resource-grid">
			<StyleTooltip
				v-for="(item, index) in currentTabData.details.slice(0, 100)"
				:key="`${currentTabData.tab_name}-${index}-${item.url}`"
				:content="item.description"
				:title-element-id="`resource-title-${idx}-${index}`"
				class="resource-card"
				:class="{ 'has-source': item.ori_url }"
			>
				<a class="resource-link" :href="item.url" target="_blank" rel="nofollow noopener">
					<span class="resource-icon" aria-hidden="true">
						<img
							v-if="item.icon?.trim() && iconStates.get(getIconKey(index)) !== 'error'"
							v-check-icon="getIconKey(index)"
							:class="{ 'resource-icon-loading': iconStates.get(getIconKey(index)) !== 'loaded' }"
							:src="getGithubAssetUrl(item.icon)"
							width="36"
							height="36"
							alt=""
							@load="iconStates.set(getIconKey(index), 'loaded')"
							@error="iconStates.set(getIconKey(index), 'error')"
						/>
						<IconsAppIcon v-if="iconStates.get(getIconKey(index)) !== 'loaded'" name="uil:globe" size="100%" />
					</span>
					<span class="resource-copy">
						<span :id="`resource-title-${idx}-${index}`" class="resource-name">{{ item.title }}</span>
						<span class="resource-description">{{ item.description }}</span>
					</span>
				</a>
				<a
					v-if="item.ori_url"
					class="resource-source"
					:href="`${item.ori_url}?ref=https://www.fre123.com`"
					target="_blank"
					rel="nofollow noopener"
					:aria-label="`打开 ${item.title} 的源网站`"
					title="打开源网站"
				>
					<IconsAppIcon name="uil:arrow-circle-right" :size="18" />
				</a>
			</StyleTooltip>
		</div>
	</section>
</template>

<script setup lang="ts">
import type { ObjectDirective } from 'vue'
import { getNavGroupIcon } from '~/config/nav-icons'
import type { IGroup } from '~/interface/nav'

const props = defineProps<{
	groupData: IGroup
	idx: number
	selectedTab?: string
}>()

const emit = defineEmits<{
	selectTab: [tabName: string]
}>()

const { getGithubAssetUrl } = useGithubAsset()
const currentTabData = computed(() => {
	const tabs = props.groupData.tab_list
	return tabs.find(({ tab_name }) => tab_name === props.selectedTab) ?? tabs[0]
})
const tabsElement = ref<HTMLElement | null>(null)
useGlassIndicator(tabsElement, () => currentTabData.value?.tab_name)

const iconStates = reactive(new Map<string, 'loaded' | 'error'>())
const getIconKey = (index: number) => `${currentTabData.value?.tab_name}-${index}`

const vCheckIcon: ObjectDirective<HTMLImageElement, string> = {
	mounted(image, { value: key }) {
		if (image.complete) {
			iconStates.set(key, image.naturalWidth > 0 ? 'loaded' : 'error')
		}
	},
}
</script>

<style scoped>
.index-nav-group {
	min-width: 0;
	scroll-margin-top: calc(var(--site-header-height) + 20px);
}

.resource-heading {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 9px 16px;
	margin-bottom: 14px;
}

.resource-heading h2 {
	display: flex;
	align-items: center;
	gap: 8px;
	margin: 0;
	color: var(--site-ink);
	font-size: 21px;
	font-weight: 700;
	line-height: 1.35;
	overflow-wrap: anywhere;
}

.resource-heading-icon {
	flex: none;
	color: #586e89;
}

.resource-tabs {
	isolation: isolate;
	display: grid;
	grid-auto-flow: column;
	grid-auto-columns: minmax(0, 1fr);
	gap: 2px;
	width: fit-content;
	max-width: 100%;
	padding: 3px;
	border-radius: 999px;
	background: linear-gradient(155deg, rgb(255 255 255 / 22%), transparent 60%), var(--site-glass-track);
	box-shadow: inset 0 1px 2px rgb(43 71 103 / 11%), inset 0 -1px 0 var(--site-glass-edge),
		0 0 0 1px rgb(60 85 118 / 4%);
	-webkit-backdrop-filter: var(--site-glass-light-filter);
	backdrop-filter: var(--site-glass-light-filter);
}

.resource-tab {
	position: relative;
	min-width: 0;
	min-height: 30px;
	padding: 5px 14px;
	border-radius: 999px;
	color: color-mix(in srgb, var(--site-muted), var(--site-ink) 15%);
	font-size: 13px;
	font-weight: 500;
	overflow-wrap: anywhere;
}

@media (hover: hover) {
	.resource-tab[aria-pressed='false']:hover:not(:active) {
		background: rgb(255 255 255 / 15%);
		color: var(--site-ink);
	}
}

.resource-tab[aria-pressed='true'] {
	color: color-mix(in srgb, var(--site-accent), var(--site-ink) 12%);
	font-weight: 600;
}

.resource-tab .site-glass-indicator {
	--indicator-fill: linear-gradient(165deg, var(--site-surface) 10%, #f5fbffeb 55%, #d4eafddb);
	box-shadow: inset 0 1px 0 var(--site-glass-edge), inset 0 -1px 2px rgb(52 107 168 / 14%),
		0 1px 2px rgb(31 60 95 / 18%), 0 3px 6px -3px rgb(31 60 95 / 18%);
}

@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) {
	.resource-tab .site-glass-indicator {
		--indicator-fill: var(--site-surface);
		box-shadow: none;
	}
}

.resource-tab:active {
	background: var(--site-selected);
	color: var(--site-accent);
}

@media (max-width: 639px) {
	.resource-tabs:has(> :nth-child(4)) {
		width: min(100%, 332px);
	}

	.resource-tabs:has(> :nth-child(4)) .resource-tab {
		padding-inline: 5px;
	}
}

@media (pointer: coarse) {
	.resource-tab {
		min-height: 44px;
		min-width: 44px;
	}
}

@media (prefers-reduced-motion: no-preference) {
	.resource-grid {
		animation: resources-in 180ms ease-out;
	}

	.resource-tab {
		transition:
			background-color var(--site-transition),
			transform var(--site-transition),
			color var(--site-transition);
	}

	.resource-tab:active {
		transform: scale(0.96);
	}
}

@keyframes resources-in {
	from { opacity: 0.6; }
}

.resource-featured {
	margin-left: auto;
	color: var(--site-accent);
	font-size: 13px;
	text-decoration: underline;
	text-underline-offset: 3px;
	overflow-wrap: anywhere;
}

.resource-grid {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: 10px;
}

.resource-card {
	position: relative;
	min-width: 0;
	border-radius: 18px;
}

/* 只移动卡片表面，避免 transform 改变 fixed 悬浮窗的定位基准。 */
.resource-card :deep(.resource-preview-trigger) {
	height: 100%;
	border: 1px solid var(--site-glass-edge);
	border-radius: inherit;
	background: var(--site-glass-highlight), var(--site-surface);
	background-color: color-mix(in srgb, var(--site-surface) 68%, var(--site-glass));
	box-shadow: inset 0 -1px 2px rgb(66 94 128 / 6%), 0 2px 5px -2px rgb(32 49 76 / 12%);
}

.resource-card:focus-within :deep(.resource-preview-trigger) {
	border-color: var(--site-focus);
}

@media (hover: hover) and (pointer: fine) {
	.resource-card:hover :deep(.resource-preview-trigger) {
		border-color: color-mix(in srgb, var(--site-accent) 24%, var(--site-glass-edge));
		background-color: var(--site-surface);
		box-shadow: inset 0 1px 1px var(--site-glass-edge), 0 2px 4px rgb(32 62 96 / 6%), 0 10px 22px -7px rgb(32 62 96 / 21%);
	}

	.resource-card:hover .resource-name {
		color: var(--site-accent);
	}
}

@media (prefers-reduced-motion: no-preference) {
	.resource-card :deep(.resource-preview-trigger) {
		transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow var(--site-transition),
			border-color var(--site-transition), background-color var(--site-transition);
	}

	.resource-name,
	.resource-source {
		transition: color var(--site-transition), background-color var(--site-transition);
	}

	@media (hover: hover) and (pointer: fine) {
		.resource-card:hover :deep(.resource-preview-trigger) {
			transform: translateY(-2px);
		}

		.resource-icon {
			transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
		}

		.resource-card:hover .resource-icon {
			transform: scale(1.06);
		}
	}

	.resource-card:active :deep(.resource-preview-trigger:active) {
		transform: scale(0.985);
		transition-duration: 90ms;
	}
}

.resource-link {
	display: flex;
	flex: 1;
	align-items: center;
	gap: 9px;
	min-width: 0;
	min-height: 76px;
	padding: 10px;
	border-radius: inherit;
	text-decoration: none;
}

.resource-card.has-source .resource-link {
	padding-right: 36px;
}

.resource-icon {
	--resource-icon-size: 36px;
	position: relative;
	display: grid;
	flex: 0 0 var(--resource-icon-size);
	place-items: center;
	width: var(--resource-icon-size);
	height: var(--resource-icon-size);
	color: #62738a;
}

.resource-icon img {
	width: 100%;
	height: 100%;
	border-radius: 50%;
	object-fit: contain;
}

.resource-icon .resource-icon-loading {
	position: absolute;
	visibility: hidden;
}

.resource-copy {
	display: grid;
	min-width: 0;
	gap: 4px;
}

.resource-name {
	overflow: hidden;
	color: var(--site-ink);
	font-size: 14px;
	font-weight: 600;
	line-height: 1.35;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.resource-link:is(:focus-visible, :active) .resource-name {
	color: var(--site-accent);
}

.resource-description {
	display: -webkit-box;
	overflow: hidden;
	color: var(--site-muted);
	font-size: 12px;
	line-height: 1.4;
	overflow-wrap: anywhere;
	-webkit-box-orient: vertical;
	-webkit-line-clamp: 2;
}

.resource-source {
	position: absolute;
	top: 50%;
	right: 5px;
	display: grid;
	place-items: center;
	width: 30px;
	height: 30px;
	border-radius: 50%;
	color: var(--site-muted);
	transform: translateY(-50%);
}

.resource-source:hover {
	background: var(--site-selected);
	color: var(--site-accent);
}

.resource-link:focus-visible,
.resource-source:focus-visible,
.resource-tab:focus-visible,
.resource-featured:focus-visible {
	outline: 2px solid var(--site-focus);
	outline-offset: -2px;
}

@media (max-width: 359px) {
	.resource-grid {
		grid-template-columns: minmax(0, 1fr);
	}
}

@media (min-width: 360px) and (max-width: 439px) {
	.resource-link {
		gap: 7px;
		padding-inline: 8px;
	}

	.resource-icon {
		--resource-icon-size: 30px;
	}

	.resource-name {
		display: -webkit-box;
		white-space: normal;
		overflow-wrap: anywhere;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
	}
}

@media (max-width: 639px) {
	.resource-heading h2 {
		width: 100%;
	}
}

@media (min-width: 640px) {
	.resource-grid {
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 186px), 1fr));
		gap: 12px;
	}

	.resource-link {
		gap: 11px;
		padding-inline: 12px;
	}

	.resource-icon {
		--resource-icon-size: 40px;
	}
}
</style>
