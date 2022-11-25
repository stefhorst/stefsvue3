<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<!-- eslint-disable @typescript-eslint/no-unused-vars -->
<!-- eslint-disable vue/no-unused-components -->

<template>
  <div v-if="basecomponent && basecomponent.canShow(thismodel)">
    <div class="row">
      <div class="col-1">
        <q-btn
          dense
          @click="canAction = !canAction"
          class="cursor-pointer q-px-xs q-py-xs bg-green-3^"
        >
          <q-avatar size="20px">
            <q-img :src="basecomponent.loadActionImage()" />
          </q-avatar>
          <q-tooltip v-if="thismodel.tooltip">
            {{ thismodel.tooltip }}
          </q-tooltip>
        </q-btn>
      </div>
      <div class="col">
        <q-input
          @change="onUpdate(thismodel)"
          :label="basecomponent.getLabelText(thismodel)"
          v-model="thismodel.strvalue"
          :id="thismodel.id"
        >
        </q-input>
      </div>
    </div>
    <ActionComponent :showAction="canAction" :model="thismodel" />

    <!--     <b-form-group
      :id="'labeltext' + thismodel.id.toString()"
      label-cols-sm="2"
      label-cols-lg="2"
      :label="basecomponent.getLabelText(thismodel)"
      style="color: darkblue"
      :label-for="'text' + thismodel.id.toString()"
      v-b-tooltip.hover
      :title="thismodel.tooltip"
    >
      <b-input-group>
        <b-input-group-prepend v-if="basecomponent.showAction(thismodel)">
          <q-btn
            size="sm"
            @click="canAction = !canAction"
            variant="transparent"
          >
            <b-img-lazy :src="basecomponent.loadActionImage()"></b-img-lazy>
          </q-btn>
        </b-input-group-prepend>
        <b-form-input
          :ref="'ref' + thismodel.id.toString()"
          :id="'text' + thismodel.id.toString()"
          type="text"
          :plaintext="!basecomponent.canEdit(thismodel)"
          v-model="thismodel.strvalue"
          @change="onUpdate(thismodel)"
        ></b-form-input>
        <b-input-group-append v-if="basecomponent.canShowMemo(thismodel)">
          <q-btn
            class="float-right sm"
            color="green-4" outline
            v-b-toggle="'collaps-' + thismodel.id.toString()"
            >&vArr;</q-btn
          >
        </b-input-group-append>
      </b-input-group>
    </b-form-group>
    <ActionComponent :showAction="canAction" :model="thismodel" />
    <div v-if="basecomponent.canShowMemo(thismodel)">
      <b-collapse aria-expanded :id="'collaps-' + thismodel.id.toString()">
         <MemoComponent :showLabel="false" :model="thismodel"></MemoComponent>
      </b-collapse>
    </div> -->
  </div>
</template>

<script lang="ts">
import { CrudType } from 'src/Services/enums';
import { globalUpdateDetailService } from 'src/Services/GlobalService';
import { IMedia, IStrDetailValue } from 'src/Services/Interfaces';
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
    medias: { default: new Array<IMedia>() },
    modus: { default: 'noedit' },
  },
  setup(props) {
    const basecomponent = inject('BaseSubComponent') as BaseSubComponent;
    if (basecomponent == undefined) {
      new Error('Bassubcomponent not registered');
    }
    const thismedias = reactive({ ...props.medias }) as IMedia[];
    const thismodel = reactive({ ...props.model });

    const canAction = ref(false);
    return {
      thismodel,
      canAction,
      basecomponent,
      thismedias,
    };
  },
  methods: {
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
