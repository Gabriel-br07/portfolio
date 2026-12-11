<script setup lang="ts">
const { t, locale } = useI18n()
const localePath = useLocalePath()
const switchLocalePath = useSwitchLocalePath()
const { footer } = useAppConfig()
const year = new Date().getFullYear()
const { open: openContactModal } = useContactModal()
const socialLinks = useSocialLinks()
const { active: mascotsActive, restore: restoreMascots, setActive: setMascotsActive } = useMascots()

// Plain crawlable links to the same page in every language (the header dropdown only renders on click).
const localeLinks = [
  { code: 'en', label: 'EN' },
  { code: 'pt', label: 'PT' },
  { code: 'es', label: 'ESP' }
] as const

const { track, trackContactLink } = useAnalytics()
const { global } = useAppConfig()

// Plain-text contact links so the contact channels exist in the static HTML (the modal only renders on click).
const linkedinUrl = computed(() =>
  String((footer?.links ?? []).find(link => String((link as { to?: string }).to ?? '').includes('linkedin.com'))?.to ?? '')
)

function onLocaleClick(code: string) {
  if (code === locale.value) return
  track('change_language', { language_from: locale.value, language_to: code, placement: 'footer' })
}

function onMailClick() {
  track('click_contact', { method: 'email', placement: 'footer' })
  openContactModal()
}

function toggleMascots() {
  setMascotsActive(!mascotsActive.value)
  track('toggle_mascots', { active: mascotsActive.value })
}

// Restores the persisted preference after hydration (never during SSR).
onMounted(restoreMascots)
</script>

<template>
  <UFooter
    class="z-10 bg-default"
    :ui="{ left: 'text-muted text-xs' }"
  >
    <template #left>
      <div class="flex flex-col items-center gap-1 text-center lg:items-start lg:text-left">
        <span>{{ t('footer.credits', { year }) }}</span>
        <ULink
          class="inline-flex min-h-6 min-w-6 items-center justify-center"
          to="https://github.com/xixicc186/clawd-emotes-skill"
          target="_blank"
          rel="noopener noreferrer"
        >{{ t('footer.mascotCredit') }}</ULink>
        <span class="flex flex-wrap justify-center gap-x-3 lg:justify-start">
          <ULink
            class="inline-flex min-h-6 min-w-6 items-center justify-center"
            :to="global.meetingLink"
            target="_blank"
            rel="noopener noreferrer"
            @click="trackContactLink(global.meetingLink, 'footer')"
          >{{ t('footer.bookCall') }}</ULink>
          <ULink
            v-if="linkedinUrl"
            class="inline-flex min-h-6 min-w-6 items-center justify-center"
            :to="linkedinUrl"
            target="_blank"
            rel="noopener noreferrer"
            @click="trackContactLink(linkedinUrl, 'footer')"
          >{{ t('footer.linkedin') }}</ULink>
          <ULink
            class="inline-flex min-h-6 min-w-6 items-center justify-center"
            :to="localePath('/resume')"
          >{{ t('footer.resume') }}</ULink>
          <ULink
            class="inline-flex min-h-6 min-w-6 items-center justify-center"
            :to="localePath('/ai-info')"
          >{{ t('footer.aiInfo') }}</ULink>
        </span>
        <nav
          :aria-label="t('locale.ariaSwitch')"
          class="flex flex-wrap justify-center gap-x-3 lg:justify-start"
        >
          <NuxtLink
            v-for="item in localeLinks"
            :key="item.code"
            :to="switchLocalePath(item.code)"
            :hreflang="item.code"
            :lang="item.code"
            :aria-current="item.code === locale ? 'true' : undefined"
            class="inline-flex min-h-6 min-w-6 items-center justify-center hover:text-default aria-[current=true]:font-semibold aria-[current=true]:text-default"
            @click="onLocaleClick(item.code)"
          >
            {{ item.label }}
          </NuxtLink>
        </nav>
      </div>
    </template>

    <template #right>
      <template v-if="socialLinks.length">
        <template
          v-for="(link, index) of socialLinks"
          :key="index"
        >
          <UButton
            v-if="isMailLink(link)"
            size="xs"
            class="cursor-pointer"
            color="neutral"
            variant="ghost"
            :icon="link.icon"
            :aria-label="link['aria-label']"
            @click="onMailClick"
          />
          <UButton
            v-else
            v-bind="{ size: 'xs', color: 'neutral', variant: 'ghost', ...link }"
            @click="trackContactLink(link.to, 'footer')"
          />
        </template>
      </template>
      <UButton
        size="xs"
        color="neutral"
        variant="ghost"
        :icon="mascotsActive ? 'i-lucide-pause' : 'i-lucide-play'"
        :aria-label="mascotsActive ? t('footer.mascotsPause') : t('footer.mascotsResume')"
        :title="mascotsActive ? t('footer.mascotsPause') : t('footer.mascotsResume')"
        @click="toggleMascots"
      />
    </template>
  </UFooter>
</template>
