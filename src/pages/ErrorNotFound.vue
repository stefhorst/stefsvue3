<template>
  <div class="fullscreen bg-amber-4 text-smokewhite text-center q-pa-md flex flex-center">
    <div>
      <div class="text-h2" style="opacity:.4">
        Huch ! Nichts gefunden hier .....
      </div>
      <q-intersection
        key="trans"
        transition="jump-up"
      >

      <q-btn  icon="arrow_left" class="q-mt-xl" color="grey-1" text-color="blue-8" unelevated to="/"
        label="Zurück" no-caps />
        </q-intersection>
    </div>
  </div>
</template>

<script setup lang="ts">

</script>
