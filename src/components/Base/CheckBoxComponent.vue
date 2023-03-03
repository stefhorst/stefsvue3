<template>
  <div v-if="baseCompService.canShow(thismodel)">
    <div
      v-if="    thismodel.valuetyp.toLowerCase() === 'checkbox' &&
        (!thismodel.listvalues || thismodel.listvalues.length == 0)
      "
    >
      <q-checkbox
        :label="baseCompService.getLabelText(thismodel)"
        :id="'check' + thismodel.id"
        :ref="'ref' + thismodel.id.toString()"

        class="float-left"
        :style="'width: 100%; '"
        v-model="checked"
        :disable="!baseCompService.canEdit(thismodel, modus)"
        @update:model-value="onCheckboxChange"
      ></q-checkbox>
    </div>
    <div v-else>
      <div class="bg-grey-1 rounded-borders">
        <span class="">{{ baseCompService.getLabelText(thismodel) }}</span>
        <q-option-group
          :disable="modus == 'noedit'"
          v-model="thismodel.strvalue"
          @update:model-value="onOptionChange"
          :options="getList(thismodel)"
          color="primary"
          inline
        />
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { IStrDetailValue } from '../../Services/Interfaces';

import { CrudType } from '../../Services/enums';
import { globalUpdateDetailService } from '../../Services/GlobalService';
import ActionComponent from './ActionComponent.vue';

import { defineComponent, inject, reactive, ref } from 'vue';
import BaseSubComponentService from './BaseSubComponentService';

export default defineComponent({
  name: 'CheckBoxComponent',
  emits: ["onModelChanged","childRefs"],
  components: { ActionComponent, BaseSubComponentService },
  props: {
    model: { default: <IStrDetailValue>{} },
    showAction: { default: false },
    modus: { default: 'noedit' },
  },

  setup(props) {
    const baseCompService = inject(
      'BaseSubComponentService'
    ) as BaseSubComponentService;
    if (baseCompService == undefined) {
      new Error('Bassubcomponent not registered');
    }
    const thismodel = reactive({ ...props.model });

    const checked = ref(props.model.strvalue == '-1');

    return {
      thismodel,
      baseCompService,
      checked,
    };
  },
  watch: {
    thismodel: {
      handler(newValue, oldValue) {
        this.$emit('onModelChanged', newValue);
      },
      deep: true
    },
  },

  methods: {
    getList(field: IStrDetailValue): any[] {
      if (field.valuetyp.toLowerCase() == 'checkbox') {
      }

      return field.listvalues.split(';').map((f) => {
        return { label: f, value: f };
      });
    },

    onCheckboxChange(newValue: any) {
      this.onUpdate(this.thismodel, newValue ? '-1' : '0');
    },

    onOptionChange(newValue: any) {
      this.onUpdate(this.thismodel, newValue);
    },

    onUpdate(model: IStrDetailValue, option: string) {
      this.$emit('onModelChanged', model);
      if (this.baseCompService.canUpdate(model)) {
        this.thismodel.strvalue = option;
        this.thismodel.crud = CrudType.updatestrvalue;
        globalUpdateDetailService.sendMessage(this.thismodel);
      }
    },
  },
});
</script>
