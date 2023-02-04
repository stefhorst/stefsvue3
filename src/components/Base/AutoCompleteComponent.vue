<template>
  <div v-if="baseCompService && baseCompService.canShow(thismodel)">
    <q-input
      v-model="strvalue"
      debounce="300"
      :ref="'ref' + thismodel.id.toString()"
      :label="baseCompService.getLabelText(thismodel)"
    >
      <template v-slot:append>
        <q-btn
          v-if="options != undefined && options.length > 0"
          dense
          class="bg-blue-1"
          @click="Open = !Open"
        >
          <q-icon
            :name="Open ? 'keyboard_arrow_up' : 'keyboard_arrow_down'"
          ></q-icon>
        </q-btn>
      </template>
    </q-input>

      <div v-if="Open">
        <q-item

          clickable
          v-for="scope in options"
          :key="scope.base_id"
          @click="setModel(scope)"
        >
          <q-item-section>
            <q-item-label>{{ scope.search }}</q-item-label>
            <q-item-label caption>{{ scope.typnames.join(';') }} </q-item-label>
          </q-item-section>
        </q-item>
      </div>


    <!--
    <q-select
      :label="baseCompService.getLabelText(thismodel)"
      color="blue-6 bg-grey-1"

      clearable
      hide-bottom-space
      closable
      :menu-offset="[8, 8]"
      use-input
      hide-selected
      map-options
      option-label="search"
      fill-input
      input-debounce="200"
      :ref="'ref' + thismodel.id.toString()"
      @update:model-value="setModel"
      :options="options"
      @filter="filterFn"
    >
      <template v-slot:option="scope">
        <q-item v-bind="scope.itemProps" @click="setModel(scope.opt)">
          <q-item-section>
            <q-item-label>{{ scope.opt.search }}</q-item-label>
            <q-item-label caption
              >{{ scope.opt.typnames.join(';') }}
            </q-item-label>
          </q-item-section>
        </q-item>
      </template>

      <template v-slot:no-option>
        <q-item>
          <q-item-section class="text-grey-3"> Nix </q-item-section>
        </q-item>
      </template>
    </q-select> -->
  </div>
</template>

<script lang="ts">
import {
  IStrDetailValue,
  IFullText,
  IInfo,
  IUser,
  IRef,
} from '../../Services/Interfaces';
import {
  globalUpdateDetailService,
  globalInfoService,
} from '../../Services/GlobalService';
import { InfoType, CrudType } from '../../Services/enums';

import { dataService } from '../../Services/DataServices';
import { defineComponent, inject, ref, reactive } from 'vue';
import BaseSubComponentService from './BaseSubComponentService';
import store from 'src/store/store';
import { thisExpression } from '@babel/types';

export default defineComponent({
  name: 'AutoCompleteComponent',
  emits: ['childRefs', 'onModelChanged'],
  props: {
    model: { default: <IStrDetailValue>{} },
    showAction: { default: false },
    modus: { default: 'noedit' },
  },
  setup(props) {
    const baseCompService = inject(
      'BaseSubComponentService'
    ) as BaseSubComponentService;

    const isactivated = ref(false);

    const canAction = ref(false);

    const thismodel = ref({ ...props.model });
    const strvalue = ref(props.model.strvalue);

    const isLoading = ref(false);
    const options = ref(new Array<IFullText>());
    const entries = ref(new Array<IFullText>());

    return {
      isactivated,
      canAction,
      thismodel,
      strvalue,
      isLoading,
      options,
      baseCompService,
      entries,
      Open: ref(false),
    };
  },
  watch: {
    strvalue: {
      handler(newValue, oldValue) {
        this.filterFn(newValue);
        if (this.thismodel.valuetyp.toLowerCase() != 'innerlink') {
          this.thismodel.strvalue = newValue;
          this.thismodel.child_base_id = undefined;
          this.setModel(newValue);
        }
      },
    },
    thismodel: {
      handler(newValue, oldValue) {
        this.$emit('onModelChanged', newValue);
      },
      deep: true,
    },
  },

  methods: {
    filterFn(val: string) {
      this.Open = false;
      val = val && val.length > 0 ? val.trim() : '';
      if (!val) return;
      if (val.trimEnd() == '') return;

      this.strsearch(val);
    },

    setModel(val: IFullText | string) {
      if (!val) return;
      var fulltext =
        val.search && this.entries.filter((f) => f.search == val.search)[0];
      if (fulltext == undefined) {
        fulltext = <IFullText>{ search: val };
      }
        this.onUpdate(fulltext);
    },

    onUpdate(model: IFullText) {
      if (model == undefined) {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Bitte eine Verknüpfung auswählen..',
          type: InfoType.warning,
          error: 'Link unbekannt',
        });
        return;
      }
      this.$emit('onModelChanged', model);
      if (this.baseCompService.canUpdate(this.thismodel)) {
        if (this.thismodel.valuetyp.toLowerCase() == 'innerlink') {
          if (model.base_id == undefined) {
            globalInfoService.sendMessage(<IInfo>{
              msg: 'Bitte auch eine Verknüpfung auswählen.. nicht wahr.',
              type: InfoType.warning,
              error: 'Link unbekannt',
            });
          } else {
            this.thismodel.crud = CrudType.updatechildbaseid;
            this.thismodel.child_base_id = model.base_id;
            this.thismodel.strvalue = model.search;
            this.strvalue = model.search;
            this.Open = false;
          }
        } else {
          this.thismodel.crud = CrudType.updatestrvalue;
          this.thismodel.strvalue =
            model.base_id != undefined ? model.search : model.search;
            this.strvalue = this.thismodel.strvalue;
          this.Open = false;
        }

        globalUpdateDetailService.sendMessage(this.thismodel);
      }
    },

    items(): IFullText[] {
      return this.options;
    },

    strsearch(value: any) {
      if (this.isactivated == false) return;

      // Items have already been loaded
      if (
        this.options != undefined &&
        value &&
        this.options.filter(
          (t) => t && t.search.startsWith(value.toLowerCase())
        ).length > 0
      ) {
        return;
      }

      // Items have already been requested
      if (this.isLoading) return;

      this.isLoading = true;
      var url = 'Service/GetAutoCompleteValues';

      dataService.InitbyToken(store.getters.user.token);
      var p = { ...this.thismodel };
      p.filter = !value ? '' : value;
      dataService
        .post<IStrDetailValue, IFullText[]>(url, p)
        .then((res) => {
          this.entries = res;
          this.options = [...new Set(this.entries)];
          this.isLoading = false;
          this.Open = true;
        })
        .catch((err) => {
          globalInfoService.sendMessage(<IInfo>{
            msg: 'Werte zum vervollständigen konnten nicht geholt werden.',
            type: InfoType.warning,
            error: err,
          });
        })
        .finally(() => (this.isLoading = false));
    },
  },

  mounted() {
    this.isactivated = true;
    this.$emit('childRefs', <IRef>{
      ref: this.$refs['ref' + this.model.id.toString()],
      id: this.model.id,
    });
  },
});
</script>
