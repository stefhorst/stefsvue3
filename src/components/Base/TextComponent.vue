<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<!-- eslint-disable @typescript-eslint/no-unused-vars -->
<!-- eslint-disable vue/no-unused-components -->

<template>
  <div>
    <div class="q-pt-md" v-if="!baseCompService.canEdit(thismodel, modus)" v-html="thismodel.strvalue">
    </div>
    <q-input v-else style="width: 100%" @update:modelValue="onUpdate(thismodel)"
      :readonly="baseCompService.isReadonly(thismodel)" :label="baseCompService.getLabelText(thismodel)"
      class="inputfield" v-model="thismodel.strvalue" :ref="'ref' + thismodel.id.toString()" :id="thismodel.id">
      <template v-slot:append>
        <q-btn v-if="baseCompService.canShowMemo(thismodel)" class="bg-blue-1 q-mr-xs" rounded @click="isopen = !isopen"
          dense v-model="isopen">
          <q-icon :name="!isopen ? 'menu' : 'close'"></q-icon>
        </q-btn>
      </template>
    </q-input>
    <div class="q-pa-xs" style="max-height: 20rem; overflow: auto; width: 100%"
      v-if="baseCompService.canShowMemo(thismodel)">
      <MemoComponent :readonly="baseCompService.isReadonly(thismodel)" :modus="modus" v-if="isopen" :showLabel="false"
        :model="thismodel"></MemoComponent>
    </div>
  </div>
</template>

<script lang="ts">
import { CrudType } from 'src/Services/enums';
import { globalUpdateDetailService } from 'src/Services/GlobalService';
import { IRef, IStrDetailValue } from 'src/Services/Interfaces';
import { defineComponent, inject, ref, reactive, watch } from 'vue';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import ActionComponent from './ActionComponent.vue';
import BaseSubComponentService from './BaseSubComponentService';
import MemoComponent from './MemoComponent.vue';

export default defineComponent({
  components: { ActionComponent, MemoComponent },
  name: 'TextComponent',
  props: {
    model: { default: <IStrDetailValue>{} },
    showAction: { default: false },
    modus: { default: 'noedit' },
  },
  emits: ['onModelChanged', 'childRefs'],
  setup(props) {
    const baseCompService = inject(
      'BaseSubComponentService'
    ) as BaseSubComponentService;
    if (baseCompService == undefined) {
      new Error('Bassubcomponent not registered');
    }
    const thismodel = ref({ ...props.model });
    watch(() => props.model, (newVal) => {
      thismodel.value = newVal;
    })
    const updates$ = new Subject<IStrDetailValue>();
    updates$.pipe(debounceTime(600)).subscribe((update) => {
      globalUpdateDetailService.sendMessage(update);
    });

    return {
      thismodel,
      baseCompService,
      updates$,
      isopen: ref(false),
    };
  },
  mounted() {
    this.$emit('childRefs', <IRef>{
      ref: this.$refs['ref' + this.model.id.toString()],
      id: this.model.id,
    });
  },
  unmounted() {
    this.updates$.complete();
  },
  watch: {

  },

  methods: {
    change(e: string) {
      this.thismodel.strvalue = e;
      this.onUpdate(this.thismodel);
    },
    onScroll(position: any) {
      console.debug(position);
    },
    hasFocus(model: IStrDetailValue): boolean {
      if (!model) return false;
      return model.page == 1 && model.pagesection == 1;
    },

    onUpdate(model: any) {
      this.$emit('onModelChanged', model);
      if (this.baseCompService.canUpdate(model)) {
        this.thismodel.crud = CrudType.updatestrvalue;
        this.updates$.next({ ...this.thismodel });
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
