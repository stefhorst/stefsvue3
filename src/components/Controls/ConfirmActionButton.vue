<template>
  <div>
    <div v-if="doAction">
      <transition name="fade">
        <b-button class="sm" pill @click="cancel()" variant="outline-secondary"
          >Abbrechen</b-button
        >
      </transition>
    </div>
    <b-button
      class="sm"
      pill
      @click="action  item()"
      variant="outline-primary"
      >{{ doAction ? 'Jetzt aber... ' + actionLabel : actionLabel }}</b-button
    >
  </div>
</template>

<script lang="ts">
import { Component, Prop, Vue, Watch } from 'vue-property-decorator';
import { IStrDetailValue } from '../../Services/Interfaces';

import { globalUpdateDetailService } from '../../Services/GlobalService';

@Component
export default class ConfirmActionButton extends Vue {
  public jetzdoAction = false;
  thismodel: IStrDetailValue = <IStrDetailValue>{};
  funct = '';
  thiscanaction = true;
  constructor() {}

   props: {
  actionLabel: string | undefined;

   props: {
  model: IStrDetailValue | undefined;

   props: {
  canaction: boolean | undefined;

   props: {
  functionName: string | undefined;

  cancel(): void {
    this.jetzdoAction = false;
  }

  data() {
    return {
      thismodel: this.model,
      thiscanaction: this.canaction,
      funct: this.functionName,
      actionLabel: this.actionLabel,
    };
  }

  public get doAction(): boolean {
    return this.jetzdoAction;
  }

  public set doAction(v: boolean) {
    this.jetzdoAction = v;
  }

  actionitem(): void {
    if (this.doAction && this.doAction === true) {
      if (this.model != undefined) {
        this.thismodel = this.model;
        this.$emit('doAction', { ...this.thismodel });
      }
    }

    this.jetzdoAction = !this.jetzdoAction;
  }

  created() {}
}
</script>
