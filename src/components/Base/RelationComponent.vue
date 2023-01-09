<template>
  <div v-if="baseCompService && baseCompService.canShow(thismodel)">
    <q-input
      :label="baseCompService.getLabelText(thismodel)"
      :id="'text' + thismodel.id.toString()"
      readonly
      class="font-weight-bold pt-0 center"
      v-model="thismodel.relations.length"
    >
      <template v-slot:append>
        <q-btn
          class="float-right sm"
          v-if="hasPictures()"
          color="blue-4"
          outline
          @click="startGallery"
          >Gallery
        </q-btn>
        <q-btn
          class="bg-white text-green-7 float-right"
          outline
          rounded
          :disabled="!canNew(thismodel)"
          @click="newRelation"
        >
          Neu...</q-btn
        >
        <DeleteButton
          class="float-right sm"
          v-if="canDelete(thismodel)"
          :functionName="'deletevalue'"
          :model="thismodel"
        ></DeleteButton>
      </template>
    </q-input>
    <ActionComponent :showAction="showAction" :model="thismodel" />
    <div>
      <q-expansion-item
        label="Verknüpfungen"
        class="full-width"
        v-model="expand"
      >
        <div class="q-qa-xs">
          <div class="row col">
            <q-btn
              rounded
              @click="edit(field.child_base_id)"
              v-for="field in thismodel.relations"
              :key="field.base_id"
            >
              [{{ field.count }}] &ensp; {{ field.child_base_identifier }}

              <q-img
                aspect-ratio="1.7"
                max-width="40"
                contain
                left
                v-if="field.gif && field.gif.length > 0"
                :src="field.gif"
              ></q-img>
            </q-btn>
          </div>
        </div>
      </q-expansion-item>
    </div>
  </div>
</template>

<script lang="ts">
import { QInput, QBtn } from 'quasar';
import router from 'src/router';
import { CrudType } from 'src/Services/enums';
import { globalUpdateDetailService } from 'src/Services/GlobalService';
import { IRelationBaseValue, IStrDetailValue } from 'src/Services/Interfaces';
import { defineComponent, inject, ref } from 'vue';
import BaseSubComponentService from './BaseSubComponentService';
import DeleteButton from '../Controls/DeleteButton.vue';
import ActionComponent from '../Base/ActionComponent.vue';

export default defineComponent({
  components: {DeleteButton, ActionComponent},
  name: 'RelationComponent',
  props: {
    model: { default: <IStrDetailValue>{} },
    showAction: { default: false },
    modus: { default: 'noedit' },
  },
  emits: ['onModelChanged'],
  setup(props) {
    const baseCompService = inject(
      'BaseSubComponentService'
    ) as BaseSubComponentService;
    if (baseCompService == undefined) {
      new Error('Bassubcomponent not registered');
    }
    const thismodel = ref({ ...props.model });
    return {
      thismodel,
      baseCompService,
      isopen: ref(false),
      expand: ref(false),
    };
  },

  methods: {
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
        (!thismodel.relations || thismodel.relations.length == 0)
      );
    },

    newRelation(): void {
      router.push(
        '/dynchild/-1/create/' +
          this.thismodel.fieldname +
          '/' +
          this.thismodel.id
      );
    },

    onUpdate(model: any) {
      this.$emit('onModelChanged', model);
      if (this.baseCompService.canUpdate(model)) {
        model.cr = CrudType.updatestrvalue;
        globalUpdateDetailService.sendMessage(model);
      }
    },
  },
});
</script>
