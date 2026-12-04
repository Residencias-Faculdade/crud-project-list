import { Component, OnInit, input, output } from '@angular/core';
import { FormsModule } from "@angular/forms"

type Exibicao = 'EDITAR' | 'CRIAR';

const PROJECT_DRAFT_KEY = 'apicenter:draft:project-form';

@Component({
  selector: 'app-project-form',
  imports: [FormsModule],
  templateUrl: './project-form.html',
  styleUrl: './project-form.css',
})
export class ProjectForm implements OnInit {
  eventVoltarPagina = output();
  eventOperacaoRealizada = output<Operacao>()
  receberExibicao = input<Exibicao>("CRIAR"); // Visualização padrão, para caso de bugs
  receberDadosEdicao = input<Projeto>({
    id: "",
    nome: "",
    ambiente: "dev"
  });
  //Criei um outro objeto apenas para evitar erros de referência
  bindingDadosProjeto: Projeto = {
    id: "",
    nome: "",
    ambiente: "dev"
  };

  constructor() { }

  ngOnInit() {
    if (this.receberExibicao() == "EDITAR") {
      this.bindingDadosProjeto = { ...this.receberDadosEdicao() }
      console.log(this.bindingDadosProjeto)
      return;
    }
    this.restaurarRascunho();
  }

  salvarRascunho(): void {
    if (this.receberExibicao() !== 'CRIAR') {
      return;
    }
    try {
      localStorage.setItem(
        PROJECT_DRAFT_KEY,
        JSON.stringify({
          nome: this.bindingDadosProjeto.nome,
          ambiente: this.bindingDadosProjeto.ambiente,
        }),
      );
    } catch {
      void 0;
    }
  }

  private restaurarRascunho(): void {
    try {
      const raw = localStorage.getItem(PROJECT_DRAFT_KEY);
      if (!raw) {
        return;
      }
      const draft = JSON.parse(raw) as { nome?: string; ambiente?: 'dev' | 'prod' };
      if (typeof draft.nome === 'string') {
        this.bindingDadosProjeto.nome = draft.nome;
      }
      if (draft.ambiente === 'dev' || draft.ambiente === 'prod') {
        this.bindingDadosProjeto.ambiente = draft.ambiente;
      }
    } catch {
      void 0;
    }
  }

  private limparRascunho(): void {
    try {
      localStorage.removeItem(PROJECT_DRAFT_KEY);
    } catch {
      void 0;
    }
  }

  enviarEventOperacaoRealizada(tipoOperacao: "EDITAR" | "CRIAR") {
    if (tipoOperacao === 'CRIAR') {
      this.limparRascunho();
    }
    this.eventOperacaoRealizada.emit({
      tipoOperacao,
      infoProjeto: { ...this.bindingDadosProjeto }
    })
  }

  enviarEventVoltarPagina() {
    this.eventVoltarPagina.emit();
  }
}
