<template>
  <div v-if="baseCompService && baseCompService.canShow(thismodel)">
    <q-input
      :id="'url' + thismodel.id"
      :label="baseCompService.getLabelText(thismodel)"
      type="text"
      :readonly="!baseCompService.canEdit(thismodel, modus)"
      :ref="'ref' + thismodel.id.toString()"
      @update:model-value="change($event)"
      :model-value="
        thismodel.strvalue == undefined || thismodel.strvalue.length == 0
          ? thismodel.memovalue
          : thismodel.strvalue
      "
      style="width: 100%"
    >
      <template v-slot:append>
        <q-btn
          v-if="thismodel.memovalue && baseCompService.canEdit(thismodel, modus)"
          @click="memomodus = !memomodus"
        >
          <q-icon color="green" name="arrow_circle_down"></q-icon>
        </q-btn>
        <q-btn
          class="q-ml-md"
          v-if="thismodel.memovalue"
          @click="goto(thismodel.memovalue)"
        >
          <q-icon color="secondary" name="forward"></q-icon>
        </q-btn>
      </template>
    </q-input>
    <div
      v-if="baseCompService.canEdit(thismodel, modus) && memomodus"
      style="width: 100%"
    >
      <MemoComponent
        :modus="modus"
        :showLabel="false"
        :model="thismodel"
      ></MemoComponent>
    </div>
  </div>
</template>

<script lang="ts">
import { IRef, IStrDetailValue } from '../../Services/Interfaces';
import { globalUpdateDetailService } from '../../Services/GlobalService';
import { CrudType } from '../../Services/enums';

import MemoComponent from './MemoComponent.vue';
import { defineComponent, inject, ref, reactive } from 'vue';
import BaseSubComponentService from './BaseSubComponentService';

export default defineComponent({
  name: 'UriComponent',
  components: { MemoComponent },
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
    const thismodel = reactive({ ...props.model });
    return {
      thismodel,
      baseCompService,
      isopen: ref(false),
      memomodus: ref(false),
    };
  },

  methods: {
    goto(uri: string) {
      window.open(uri, '_new');
    },
    hasUrlTitel(model: IStrDetailValue) {
      return (
        model.strvalue &&
        model.strvalue.length > 0 &&
        model.strvalue.indexOf('//') == -1
      );
    },
    change(e: any) {
      this.thismodel.memovalue = e;
      this.onUpdate(this.thismodel);
      console.debug(e);
    },
    onUpdate(model: any) {
      this.$emit('onModelChanged', model);
      if (this.baseCompService.canUpdate(model)) {
        model.crud = CrudType.updatememovalue;
        globalUpdateDetailService.sendMessage(model);
      }
    },
  },

  mounted() {
    this.$emit('childRefs', <IRef>{
      ref: this.$refs['ref' + this.model.id.toString()],
      id: this.model.id,
    });
    this.thismodel.memovalue =
      this.thismodel.memovalue == undefined ||
      this.thismodel.memovalue.length == 0
        ? this.thismodel.strvalue
        : this.thismodel.memovalue;
  },
});
</script>
