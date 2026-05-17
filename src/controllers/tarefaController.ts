// src/controllers/tarefaController.ts
import { Request, Response } from "express";
import * as TarefaModel from "../models/tarefaModel";
import { ApiResponse, Tarefa, FiltroQuery } from "../interfaces";

export async function listar(req: Request<{},{},{},FiltroQuery>, res: Response) {
  try {
    let tarefas = await TarefaModel.listarTodas();
    if (req.query.concluida === "true") tarefas = tarefas.filter(t => t.concluida);
    if (req.query.concluida === "false") tarefas = tarefas.filter(t => !t.concluida);
    if (req.query.prioridade) tarefas = tarefas.filter(t => t.prioridade === req.query.prioridade);
    res.json({ sucesso: true, dados: tarefas } as ApiResponse<Tarefa[]>);
  } catch { res.status(500).json({ sucesso: false, erro: 'Erro interno' }); }
}

export async function criar(req: Request, res: Response) {
  try {
    const { titulo, descricao, prioridade } = req.body;
    const erros: string[] = [];
    if (!titulo || typeof titulo !== "string") erros.push("titulo é obrigatório");
    if (!["alta","media","baixa"].includes(prioridade)) erros.push("prioridade inválida");
    if (erros.length > 0) { res.status(400).json({ sucesso:false, erros }); return; }
    const nova = await TarefaModel.criar({ titulo, descricao, prioridade });
    res.status(201).json({ sucesso: true, dados: nova });
  } catch { res.status(500).json({ sucesso: false, erro: 'Erro interno' }); }
}

export async function buscarPorId(req: Request<{ id: string },{},{},FiltroQuery>, res: Response) {
  try { 
    const id = parseInt(req.params.id);
    const tarefa = await TarefaModel.buscarPorId(id);

    if (!tarefa) {
      res.status(404).json({ sucesso: false, erro: "Tarefa não conseguiu ser encontrada"})
      return;
    }
    res.json({ sucesso: true, dados: tarefa})
  }
  catch {
    res.status(500).json({sucesso: false, erro: "Erro interno do servidor"})
    }
}

export async function atualizar (req: Request<{id: string},{},{titulo?: string; descricao?: string; prioridade?: "alta" | "media" | "baixa"; concluida?: boolean},FiltroQuery>, res: Response) {
  try {
    const id = parseInt(req.params.id);
    const {titulo, descricao, prioridade, concluida} = req.body

    if (prioridade && !["alta", "media", "baixa"].includes(prioridade)) {
      res.status(404).json({ sucesso: false, erro: "Prioridade inválida"})
      return;
    }

    const dadosParaAtualizar: Partial<Tarefa> = {};
    if (titulo !== undefined) dadosParaAtualizar.titulo = titulo;
    if (descricao !== undefined) dadosParaAtualizar.descricao = descricao;
    if (prioridade !== undefined) dadosParaAtualizar.prioridade = prioridade;
    if (concluida !== undefined) dadosParaAtualizar.concluida = concluida;

    const tarefaAtualizada = await TarefaModel.atualizar(id, dadosParaAtualizar);

    if (!tarefaAtualizada) {
      res.status(404).json({ sucesso: false, erro: "Não foi possível encontrar as propriedades da sua tarefa."})
      return;
    }
  }
  catch {
    res.status(500).json({ sucesso: false, erro: "Erro interno no servidor"});
  }
}

export async function remover(req: Request<{id: string}, {}, {}>, res: Response) {
  try{
    const id = parseInt(req.params.id);
    const removida = await TarefaModel.remover(id);

    if (!removida) {
      res.status(404).json({sucesso: false, erro: "Não foi possível encontrar a tarefa."});
      return;
    }

    res.status(204).send();
  }
  catch {
    res.status(500).json({ sucesso: false, erro: "Erro interno no servidor"});
  }
}

export async function listarPagina (req: Request, res: Response) {
  try{
    const tarefas = await TarefaModel.listarTodas();
    res.render("tarefas", { tarefas })
  }
  catch {
    res.render("erro", {mensagem: "Erro ao carregar página."})
  }
}

export async function detalhePagina (req: Request<{id: string}, {}, {}>, res: Response) {
  try {
    const id = parseInt(req.params.id);
    const tarefa = await TarefaModel.buscarPorId(id)

    if (!tarefa) {
      res.render("erro", { mensagem: "Tarefa não encontrada" })
      return;
    }

    res.render("detalhe", { tarefa });
  }
  catch {
    res.render("erro", { mensagem: "Erro interno ao carregar tarefa" })
  }
}

export async function cadastrarPagina (req: Request, res: Response) {

  res.render("cadastrar");

}

export async function cadastrarForm (req: Request<{}, {}, { titulo: string, descricao: string, prioridade: "alta" | "media" | "baixa" }>, res: Response) {
  try {
    const { titulo, descricao, prioridade } = req.body;
    
    if(!titulo) {
      res.render( "erro", { mensagem: "Dados inválidos para o título." })
      return;
    }

    await TarefaModel.criar({ titulo, descricao, prioridade});
    res.redirect("/pagina/tarefas");
  }
  catch {
    res.render("erro", {mensagem: "Erro interno no salvamento."})
  }
}

export async function concluirForm (req: Request<{ id: string }, {}, {}>, res: Response) {
  try{
    const id = parseInt(req.params.id);
    const atualizada = await TarefaModel.alternarConclusao(id);
    
    if (!atualizada) {
      res.render("erro", {mensagem: "Não foi possível encontrar sua tarefa."})
      return;
    }

    res.redirect("/pagina/tarefas");
  }
  catch {
    res.render("erro", { mensagem: "Erro interno na mudança de status." })
  }
}

export async function excluirForm (req: Request<{ id: string }, {}, {}>, res: Response) {
  try {
    const id = parseInt(req.params.id);
    const removida = await TarefaModel.remover(id);

    if (!removida) {
      res.render("erro", {mensagem: "Não foi possível encontrar a sua tarefa."})
      return;
    }
    res.redirect("/pagina/tarefa");
  }
  catch {
    res.render("erro", {mensagem: "Erro interno na exclusão do formulário."})
  }
}