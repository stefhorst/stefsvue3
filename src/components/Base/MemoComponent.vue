<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<!-- eslint-disable @typescript-eslint/no-unused-vars -->
<!-- eslint-disable vue/no-unused-components -->
<template>
  <div></div>
  <!--  <div>
    <div v-if="basecomponent.canShow(thismodel)">
      <b-form-group
        :id="'labelmemo' + thismodel.id"
        :label-cols-sm="labelcols"
        :label-cols-lg="labelcols"
        style="color: darkblue"
        :label="
          thisshowLabel
            ? canShowLabel(thismodel)
              ? getLabelText(thismodel)
              : ''
            : ' '
        "
        :label-for="'memo' + thismodel.id"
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
          <b-form-textarea
            v-if="basecomponent.canEditMemo(thismodel)"
            :ref="'ref' + thismodel.id.toString()"
            :id="'memo' + thismodel.id"
            :rows="textarearows"
            size="sm"
            max-rows="8"
            v-model="thismodel.memovalue"
            @change="onUpdate(thismodel)"
          ></b-form-textarea>
          <div
            style="background-color: ghostwhite; width: 100%"
            v-if="!canEditMemo(thismodel)"
          >
            <span v-html="thismodel.memovalue"></span>
          </div>
        </b-input-group>
      </b-form-group>

      <ActionComponent
        @labelsize="setlabelsize"
        :showAction="canAction"
        :model="thismodel"
      />
    </div>
  </div> -->
</template>

<script lang="ts">
import { IStrDetailValue } from '../../Services/Interfaces';
import { InfoType, CrudType } from '../../Services/enums';
import { globalUpdateDetailService } from '../../Services/GlobalService';
import ActionComponent from './ActionComponent.vue';
import { defineComponent, inject, ref } from 'vue';
import BaseSubComponent from './BaseSubComponent';


export default defineComponent({
  name: 'MemoComponent',
  setup() {
    const basecomponent = inject('BaseSubComponent') as BaseSubComponent;

    return {
      labelcols: 2,
      textarearows: 2,
      showLabel: ref(true),
      thismodel: ref(<IStrDetailValue>{}),
      basecomponent
    }

  },
  props: {
    // showLabel: boolean | undefined;
  },
  methods: {
    setlabelsize(rowcols: any): void {
      if (!rowcols) return;
      this.labelcols = rowcols.cols;
      if (rowcols.rows) {
        this.textarearows = this.textarearows * rowcols.rows;
      }
    },

    onUpdate(model: any) {
      if (this.basecomponent.canUpdate(model)) {
        {
          this.thismodel.crud = CrudType.updatememovalue;
          globalUpdateDetailService.sendMessage(this.thismodel);
        }
      }
    },
  },
});
</script>
