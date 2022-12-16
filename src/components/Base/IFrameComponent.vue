<template>
  <div style="width: 100%" v-if="basecomponent.canShow(thismodel)">
    <div style=" width: 80%; margin;: auto" v-html="thismodel.memovalue"></div>
  </div>
</template>

<script lang="ts">
import { IStrDetailValue } from '../../Services/Interfaces';
import { globalUpdateDetailService } from '../../Services/GlobalService';
import { CrudType } from '../../Services/enums';
import { defineComponent, inject, reactive } from 'vue';
import BaseSubComponent from './BaseSubComponent';

export default defineComponent({
  name: 'IFrameComponent',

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
    };
  },

  methods: {
    onUpdate(model: any) {
      this.$emit('onModelChanged', model);
      if (this.basecomponent.canUpdate(model)) {
        {
          model.crud = CrudType.updatestrvalue;
          globalUpdateDetailService.sendMessage(model);
        }
      }
    },
  },
});
</script>
