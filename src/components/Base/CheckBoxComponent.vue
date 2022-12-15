<template>
  <div v-if="basecomponent.canShow(thismodel)">
    <div
      v-if="
        thismodel.valuetyp.toLowerCase() === 'checkbox' &&
        (!thismodel.listvalues || thismodel.listvalues.length == 0)
      "
    >
      <div class="bg-grey-1 q-pa-sm rounded-borders">
        <span>{{ basecomponent.getLabelText(thismodel) }}</span>
        <q-checkbox
          size="sm"
          :label="basecomponent.getLabelText(thismodel)"
          :id="'check' + thismodel.id"
          v-model="checked"
          @update:model-value="onCheckboxChange"
        ></q-checkbox>
      </div>
    </div>
    <div v-else>
      <div class="bg-grey-1 q-pa-sm rounded-borders">
        <span>{{ basecomponent.getLabelText(thismodel) }}</span>
        <q-option-group
          dense
          size="sm"
          :label="basecomponent.getLabelText(thismodel)"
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
import BaseSubComponent from './BaseSubComponent';

export default defineComponent({
  name: 'CheckBoxComponent',
  components: { ActionComponent, BaseSubComponent },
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

    const checked = ref(props.model.strvalue == '-1');

    return {
      thismodel,
      basecomponent,
      checked,
    };
  },
  watch: {
    thismodel: {
      handler(newValue, oldValue) {
        this.$emit('onModelChanged', newValue);
      },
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
      if (this.basecomponent.canUpdate(model)) {
        this.thismodel.strvalue = option;
        this.thismodel.crud = CrudType.updatestrvalue;
        globalUpdateDetailService.sendMessage(this.thismodel);
      }
    },
  },
});
</script>
