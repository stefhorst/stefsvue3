<template>
  <div v-if="canShow(thismodel)">
    <b-form-group
      :id="'labeltext' + thismodel.id.toString()"
      label-cols-sm="2"
      label-cols-lg="2"
      :label="getLabelText(thismodel)"
      style="color: darkblue"
      :label-for="'text' + thismodel.id.toString()"
      v-b-tooltip.hover
      :title="thismodel.tooltip"
    >
      <b-input-group>
        <b-input-group-prepend v-if="showAction(thismodel)">
          <b-button
            size="sm"
            @click="canAction = !canAction"
            variant="transparent"
          >
            <b-img-lazy :src="loadActionImage()"></b-img-lazy>
          </b-button>
        </b-input-group-prepend>
        <b-form-input
          :ref="'ref' + thismodel.id.toString()"
          :id="'text' + thismodel.id.toString()"
          type="text"
          :plaintext="!canEdit(thismodel)"
          v-model="thismodel.strvalue"
          @change="onUpdate(thismodel)"
        ></b-form-input>
        <b-input-group-append v-if="canShowMemo(thismodel)">
          <b-button
            class="float-right sm"
            variant="outline-success"
            v-b-toggle="'collaps-' + thismodel.id.toString()"
            >&vArr;</b-button
          >
        </b-input-group-append>
      </b-input-group>
    </b-form-group>
    <ActionComponent :showAction="canAction" :model="thismodel" />
    <div v-if="canShowMemo(thismodel)">
      <b-collapse aria-expanded :id="'collaps-' + thismodel.id.toString()">
        <MemoComponent :showLabel="false" :model="thismodel"></MemoComponent>
      </b-collapse>
    </div>
  </div>
</template>

<script lang="ts">
import { CrudType } from 'src/Services/enums';
import { globalUpdateDetailService } from 'src/Services/GlobalService';
import { IStrDetailValue } from 'src/Services/Interfaces';
import { defineComponent, ref } from 'vue';
import ActionComponent from './ActionComponent.vue';
import BaseSubComponent from './BaseSubComponent.vue';
import MemoComponent from './MemoComponent.vue';

export default defineComponent({
  extends: [BaseSubComponent],
  components: { ActionComponent, MemoComponent },
  name: 'TextComponent',
  setup() {
    const thismodel = ref(<IStrDetailValue>{});
    const canAction = ref(false);
    return {
      thismodel,
      canAction,
    };
  },
  methods: {
    hasFocus(model: IStrDetailValue): boolean {
      if (!model) return false;
      return model.page == 1 && model.pagesection == 1;
    },

    onUpdate(model: any) {
      if (this.canUpdate(model)) {
        this.thismodel.crud = CrudType.updatestrvalue;
        globalUpdateDetailService.sendMessage(this.thismodel);
      }
    },
  },
});
</script>
