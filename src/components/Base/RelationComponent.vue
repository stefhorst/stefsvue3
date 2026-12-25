<template>
  <div class="q-pa-xs">
    <q-input v-if="!isRelation()" :label="baseCompService.getLabelText(thismodel)"
      :id="'text' + thismodel.id.toString()" readonly class="font-weight-bold pt-0 center"
      :ref="'ref' + thismodel.id.toString()" v-model="relations.length">
      <template v-slot:append>
        <q-btn class="float-right sm" v-if="hasPictures()" color="blue-4" outline @click="startGallery">Gallery
        </q-btn>

        <q-btn class="bg-white text-green-7 float-right q-mr-xs" outline rounded :disabled="!canNew(thismodel)"
          @click="newRelation">
          Neu...</q-btn>

        <DeleteButton class="float-right" v-if="canDelete(thismodel)" :functionName="'deletevalue'" :model="thismodel">
        </DeleteButton>

      </template>
    </q-input>


    <q-expansion-item v-if="isRelation()" :label="thismodel.fieldname" class="full-width " v-model="expand">
      <template v-slot:header>
        <div class="row col-12 q-qa-xs">
          <div class="col">
            <q-input @update:modelValue="change" class="w-full" dense color="blue" rounded
              :model-value="thismodel.strvalue" :label="thismodel.fieldlabel ?? thismodel.fieldname" :id="thismodel.id">
            </q-input>
          </div>
          <div class="col-1"> {{ relations.length }}</div>

          <div class="col-3">
            <DeleteButton v-if="canDelete(thismodel)" class=" float-right q-mr-xs" :functionName="'deletevalue'"
              :model="thismodel">
            </DeleteButton>
          </div>
          <div class="col-2">
            <q-btn dense class="float-right bg-white text-green-7 q-ml-xs q-mr-md" outline rounded
              :disabled="!canNew(thismodel)" @click="newRelation">
              <q-icon name="add"></q-icon>
            </q-btn>
          </div>
        </div>
      </template>
      <div class="q-qa-xs">
        <div class="row col">

          <q-btn rounded dense class="bg-blue-1 q-ma-xs" @click="edit(field.child_base_id)" v-for="field in relations"
            :key="field.base_id">
            [{{ field.count }}] &ensp; {{ field.child_base_identifier }}

            <q-img aspect-ratio="1.7" max-width="40" contain left v-if="field.gif && field.gif.length > 0"
              loading="lazy" :src="field.gif"></q-img>
          </q-btn>
        </div>
      </div>
    </q-expansion-item>
    <!-- <ActionComponent :showAction="showAction" :model="thismodel" /> -->


  </div>
</template>

<script lang="ts">
import { QInput, QBtn, QExpansionItem, QImg } from 'quasar';
import router from 'src/router';
import { CrudType } from 'src/Services/enums';
import { globalInfoService, globalUpdateDetailService } from 'src/Services/GlobalService';
import { IInfo, IRef, IRelation, IRelationBaseValue, IStrDetailValue } from 'src/Services/Interfaces';
import { defineComponent, inject, ref, watch } from 'vue';
import BaseSubComponentService from './BaseSubComponentService';
import DeleteButton from '../Controls/DeleteButton.vue';
import ActionComponent from '../Base/ActionComponent.vue';
import { expand } from 'rxjs';
import { dataService } from 'src/Services/DataServices';
import store from 'src/store/store';

export default defineComponent({
  components: { DeleteButton, ActionComponent },
  name: 'RelationComponent',
  props: {
    model: { default: <IStrDetailValue>{} },
    showAction: { default: false },
    modus: { default: 'noedit' },
    fullscreen: { default: false },
  },
  emits: ['onModelChanged', "childRefs"],
  setup(props) {
    const baseCompService = inject(
      'BaseSubComponentService'
    ) as BaseSubComponentService;
    if (baseCompService == undefined) {
      new Error('Bassubcomponent not registered');
    }
    const thismodel = ref({ ...props.model });
    watch(() => props.model, (newVal) => {
      thismodel.value = newVal;
    });
    const relations = ref(new Array<IRelationBaseValue>())
    return {
      thismodel,
      baseCompService,
      isopen: ref(false),
      expand: ref(props.fullscreen),
      relations
    };
  },

  methods: {
    change(e: string) {
      this.thismodel.strvalue = e;
      this.onUpdate(this.thismodel);
    },
    isRelation() {
      return this.thismodel?.valuetyp.toLowerCase() == 'relation'
    },
    hasPictures(): boolean {
      return this.thismodel.fieldname.toLowerCase() == 'bilder';
    },

    getLabel(fld: IRelationBaseValue): string {
      return fld.child_base_identifier;
    },
    startGallery(): void {
      router.push('/gallery/' + this.thismodel.base_id);
    },

    edit(e: number): void {
      router.push('/dyn/' + e + '/update/' + this.thismodel.fieldname);
    },

    canNew(thismodel: IStrDetailValue): boolean {
      return true;
    },

    canDelete(thismodel: IStrDetailValue): boolean {
      return (
        thismodel != undefined &&
        thismodel.id > 0 &&
        thismodel.visibility?.toLowerCase() != 'readonly'
      );
    },

    newRelation(): void {
      router.push(
        '/dynchild/-1/create/' +
        (this.thismodel.inputtype != undefined && this.thismodel.inputtype.length > 0 ? this.thismodel.inputtype : this.thismodel.fieldname) +
        '/' +
        this.thismodel.id
      );
    },

    onUpdate(model: any) {
      model.crud = CrudType.updatestrvalue;
      this.$emit('onModelChanged', model);
      if (this.baseCompService.canUpdate(model)) {
        model.cr = CrudType.updatestrvalue;
        globalUpdateDetailService.sendMessage(model);
      }
    },
  }, mounted() {
    this.$emit('childRefs', <IRef>{ ref: this.$refs['ref' + this.model.id.toString()], id: this.model.id });
    var id = this.model.id;
    dataService.InitbyToken(store.getters.user.token);

    var url =
      'Service/GetRelatedBaseValuesbyValueid/' + id + "/10";
    dataService.InitbyToken(store.getters.user.token);
    dataService.get<IRelationBaseValue[]>(url).then(
      (g) => {
        this.relations = g;
      },
      (e) => {
        globalInfoService.sendMessage(<IInfo>{
          msg: 'Getting details for feeds',
          error: e,
        });
      }
    );

  }
});
</script>
