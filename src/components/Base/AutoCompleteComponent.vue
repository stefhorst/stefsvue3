<template >
  <div v-if="basecomponent.canShow(thismodel)">
    <b-form-group :id="'action' + thismodel.id.toString()" label-cols-sm="2" label-cols-lg="2"
      :label="basecomponent.getLabelText(thismodel)" style="color:  darkblue; "
      :label-for="'actionimage' + thismodel.id" v-b-tooltip.hover :title="thismodel.tooltip">
      <b-input-group>
        <b-input-group-prepend v-if="basecomponent.showAction(thismodel)">
          <b-button size="sm" @click="canAction = !canAction" variant="transparent">
            <b-img-lazy :src="basecomponent.loadActionImage()"></b-img-lazy>
          </b-button>
        </b-input-group-prepend>

        <v-combobox v-model="autovalue" :ref="'ref' + thismodel.id.toString()"
          :id="'actionimage' + thismodel.id.toString()" :items="entries" :loading="isLoading" item-text="search"
          item-value="search" :readonly="!basecomponent.canEdit(thismodel)" attach allow-overflow
          @change="onUpdate(autovalue)" @input="inputValue()" v-model:search-input="strsearch" color="white"
          :return-object="true"></v-combobox>
      </b-input-group>
    </b-form-group>
    <ActionComponent :showAction="canAction" :model="thismodel" />
  </div>
</template>

<script lang="ts">
import {
  IStrDetailValue,
  IStrValue,
  ISelectItem,
  IFullText,
  IFullTextBase,
  IInfo,
  IUser
} from '../../Services/Interfaces';
import {
  globalUpdateDetailService,
  globalInfoService
} from '../../Services/GlobalService';
import { InfoType, CrudType } from '../../Services/enums';
import ActionComponent from './ActionComponent.vue';

import { dataService } from '../../Services/DataServices';
import store from 'src/store/store';
import { defineComponent, inject, ref } from 'vue';
import { BaseSubComponent } from './BaseSubComponent';


export default defineComponent({
  name: 'AutoCompleteComponent',
  setup() {


    const strsearch = ref('');

    const user = ref(<IUser>{});
    const isactivated = ref(false);

    const canAction = ref(false);

    const thismodel = ref(<IStrDetailValue>{});
    const autovalue = ref(null);
    const isLoading = ref(false);
    const entries = ref(new Array<IFullText>());

    const basecomponent = inject('BaseSubComponent') as BaseSubComponent;

    return {
      strsearch, user, isactivated, canAction, thismodel, autovalue, isLoading, entries, basecomponent,
    }
  },
  methods: {

    onUpdate(model: any) {
      if (this.basecomponent.canUpdate(this.thismodel)) {
        if (this.thismodel.valuetyp.toLowerCase() == 'innerlink') {
          if (model.base_id == undefined) {
            globalInfoService.sendMessage(<IInfo>{
              msg: 'Bitte auch eine Verknüpfung auswählen.. nicht wahr.',
              type: InfoType.warning,
              error: 'Link unbekannt'
            });
          } else {
            this.thismodel.crud = CrudType.updatechildbaseid;
            this.thismodel.child_base_id = model.base_id;
            this.thismodel.strvalue = model.search;
          }
        } else {
          this.thismodel.crud = CrudType.updatestrvalue;
          this.thismodel.strvalue =
            model.base_id != undefined ? model.search : model;
        }

        globalUpdateDetailService.sendMessage(this.thismodel);
      }
    },


    inputValue() {
      if (!this.strsearch) {
        switch (this.thismodel.fieldname.toLowerCase()) {
          case 'ort':
            this.strsearch = '';
        }
      }
    },

    items(): IFullText[] {
      return this.entries;
    }
  },
  watch: {


    strsearch(value: any) {


      if (this.isactivated == false) return;

      // Items have already been loaded
      if (this.items != undefined && this.items.length > 0) return;

      // Items have already been requested
      if (this.isLoading) return;

      this.isLoading = true;
      var url = 'Service/GetAutoCompleteValues';

      dataService.InitbyToken(this.user.token);

      this.thismodel.filter = !value ? '' : value;
      dataService
        .post<IStrDetailValue, IFullText[]>(url, this.thismodel)
        .then(res => {
          this.entries = res;
          this.isLoading = false;
        })
        .catch(err => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Werte zum vervollständigen konnten nicht geholt werden.',
            type: InfoType.warning,
            error: err
          });
        })
        .finally(() => (this.isLoading = false));
    }
  },


  mounted() {
    this.isactivated = true;

  }
})
</script>

