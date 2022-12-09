<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<!-- eslint-disable @typescript-eslint/no-unused-vars -->
<!-- eslint-disable vue/no-unused-components -->

<template>
  <div
    class="row"
    style="min-width: 90%"
    v-if="basecomponent && basecomponent.canShow(thismodel)"
  >
    <span
      v-if="modus == undefined || modus == 'noedit'"
      v-html="thismodel.strvalue"
    >
    </span>
    <q-input
      v-else
      size="50"
      style="min-width: 90%"
      @change="onUpdate(thismodel)"
      :label="basecomponent.getLabelText(thismodel)"
      class="inputfield"
      v-model="thismodel.strvalue"
      :id="thismodel.id"
    >
      <template v-slot:append>
        <q-expansion-item
          v-if="basecomponent.canShowMemo(thismodel)"
          expand-separator
          icon="down"
          v-model="isopen"
        >
        </q-expansion-item>
      </template>
    </q-input>
    <div class="q-pa-md" style="max-height: 20rem; overflow: auto; width: 100%">
      <MemoComponent
        v-if="isopen"
        :showLabel="false"
        :model="thismodel"
      ></MemoComponent>
    </div>
  </div>
</template>

<script lang="ts">
import { CrudType } from 'src/Services/enums';
import { globalUpdateDetailService } from 'src/Services/GlobalService';
import { IStrDetailValue } from 'src/Services/Interfaces';
import { defineComponent, inject, ref, reactive } from 'vue';
import ActionComponent from './ActionComponent.vue';
import BaseSubComponent from './BaseSubComponent';
import MemoComponent from './MemoComponent.vue';

export default defineComponent({
  components: { ActionComponent, MemoComponent },
  name: 'TextComponent',
  props: {
    model: { default: <IStrDetailValue>{} },
    showAction: { default: false },
    modus: { default: 'noedit' },
  },
  setup(props) {
    const basecomponent = inject('BaseSubComponent') as BaseSubComponent;
    if (basecomponent == undefined) {
      new Error('Bassubcomponent not registered');
    }
    const thismodel = reactive({ ...props.model });
    return {
      thismodel,
      basecomponent,
      isopen: ref(false),
    };
  },
  methods: {
    onScroll(position) {
      console.debug(position);
    },
    hasFocus(model: IStrDetailValue): boolean {
      if (!model) return false;
      return model.page == 1 && model.pagesection == 1;
    },

    onUpdate(model: any) {
      if (this.basecomponent.canUpdate(model)) {
        this.thismodel.crud = CrudType.updatestrvalue;
        globalUpdateDetailService.sendMessage(this.thismodel);
      }
    },
  },
});
</script>
<style>
.inputfield {
  width: 50vh;
}
</style>
