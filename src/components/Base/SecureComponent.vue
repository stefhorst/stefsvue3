<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<!-- eslint-disable @typescript-eslint/no-unused-vars -->
<!-- eslint-disable vue/no-unused-components -->

<template>
  <div v-if="viewmodel.AllowSaveEnccryptCode()" >
    <div class="q-pt-md" v-if="!baseCompService.canEdit(thismodel, modus)" v-html="thismodel.strvalue">
    </div>
    <q-input v-else style="width: 100%" @update:modelValue="onUpdate(thismodel)" autogrow
      :readonly="baseCompService.isReadonly(thismodel)"
      :label="baseCompService.getLabelText(thismodel)" class="inputfield" v-model="thismodel.strvalue"
      :ref="'ref' + thismodel.id.toString()" :id="thismodel.id">
    </q-input>

  </div>
</template>

<script lang="ts">
import { CrudType } from 'src/Services/enums';
import { globalUpdateDetailService } from 'src/Services/GlobalService';
import { IRef, IStrDetailValue } from 'src/Services/Interfaces';
import { defineComponent, inject, ref, reactive, watch } from 'vue';
import ActionComponent from './ActionComponent.vue';
import BaseSubComponentService from './BaseSubComponentService';
import LoginViewModel from 'src/Services/LoginViewModel';

export default defineComponent({
  components: { ActionComponent },
  name: 'SecureComponent',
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
      new Error('Basesubcomponent not registered');
    }
    const thismodel = ref({ ...props.model });
    const viewmodel = ref(new LoginViewModel());
    watch(()=>props.model, (newVal) => {
      thismodel.value =  newVal;
        })

    return {
      viewmodel,
      thismodel,
      baseCompService,
      isopen: ref(false),
    };
  },
  mounted() {
    this.$emit('childRefs', <IRef>{
      ref: this.$refs['ref' + this.model.id.toString()],
      id: this.model.id,
    });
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
