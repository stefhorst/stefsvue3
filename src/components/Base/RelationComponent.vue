<template>
  <div v-if="basecomponent && basecomponent.canShow(thismodel)">

        <q-input
          :id="'text' + thismodel.id.toString()"
          type="text"
          class="font-weight-bold pt-0 center"
          readonly
          v-model="thismodel.relations.length"
        >
        <template v-slot:append>
          <q-btn
            class="float-right sm"
            v-if="hasPictures()"
            color="blue-4" outline
            @click="startGallery"
            >Gallery
          </q-btn>
          <q-btn
            class="float-right sm"
            color="blue-4" outline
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
          <q-btn
            class="float-right sm"
            color="green-4" outline
            v-b-toggle="'collapsrel-' + thismodel.id.toString()"
            >&vArr;</q-btn
          >
        </template>

      </q-input>


    <ActionComponent :showAction="canAction" :model="thismodel" />
    <div>
      <b-collapse aria-expanded :id="'collapsrel-' + thismodel.id.toString()">
        <div class="q-qa-xs">
          <b-form-group
            :id="'labeltext2' + thismodel.id.toString()"
            label-cols-sm="2"
            label-cols-lg="2"
            label
            style="color: darkblue"
          >
            <b-input-group>
              <v-btn
                block
                rounded
                @click="edit(field.child_base_id)"
                v-for="field in thismodel.relations"
                :key="field.base_id"
              >
                <v-row>
                  <v-col cols="6" style="text-align: left">{{
                    getLabel(field)
                  }}</v-col>
                  <v-col>
                    <v-img
                      aspect-ratio="1.7"
                      max-width="40"
                      contain
                      left
                      v-if="field.gif && field.gif.length > 0"
                      :src="field.gif"
                    ></v-img>
                  </v-col>
                </v-row>
              </v-btn>
            </b-input-group>
          </b-form-group>
        </div>
      </b-collapse>
    </div>
  </div>
</template>

<script setup lang="ts">

import { IStrDetailValue, IRelationBaseValue } from "../../Services/Interfaces";
import { globalUpdateDetailService } from "../../Services/GlobalService";
import { InfoType, CrudType } from "../../Services/enums";
import ActionComponent from "./ActionComponent.vue";
import MemoComponent from "./MemoComponent.vue";
import router from 'src/router';
import DeleteButton from "../Controls/DeleteButton.vue";
import { type } from "os";
import { defineComponent, inject } from "vue";
import { BaseSubComponent } from "./BaseSubComponent";


export default  defineComponent({
  components: { ActionComponent, MemoComponent, DeleteButton },
  name = "RelationComponent",
  setup(props) {
    const basecomponent = inject('BaseSubComponent') as BaseSubComponent;

    this.canAction = false;
  },
  methoda: {

  hasPictures() :  boolean
  {
    return this.thismodel.fieldname.toLowerCase() == "bilder";
  },


  getLabel(fld: IRelationBaseValue ) : string
{
   return fld.child_base_identifier;
},
    startGallery(): void
{
    router.push("/gallery/" + this.thismodel.base_id);
},

  edit(e:number): void {
    router.push("/dyn/" + e + "/update/" + this.thismodel.fieldname);
  },


 nNew(thismodel: IStrDetailValue) : boolean
  {
    return ( th


  canDelete(thismodel: IStrDetailValue) : boolean
  {
    return ( thismodel !=  undefined) && ( !thismodel.relations || thismodel.relations.length == 0 );
  }


  newRelation(): void {
    router.push(
"/dynchild/-1/create/" +
  this.thismodel.fieldname +
  "/" +
  this.thismodel.id
    );
  }



  onUpdate(model: any) {
    if (this.canUpdate(model)) {
model.cr  = CrudType.updatestrvalue;
globalUpdateDetailService.sendMessage(model);
    }
  }

  public data() {
    return {
thismodel: this.model,
canAction: false
    };
  }
       ed() {}
</script>
