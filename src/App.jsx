import React, { useState, useEffect } from 'react'
import { supabase } from './supabaseClient'
import './App.css'

// Perguntas do Quiz de Segunda Guerra
const PERGUNTAS = [
  {
    titulo: "Em que ano teve início a Segunda Guerra Mundial?",
    opcoes: ["1914", "1939", "1945", "1935"],
    correta: 1
  },
  {
    titulo: "Qual evento provocou a entrada dos Estados Unidos na guerra em 1941?",
    opcoes: ["Ataque a Pearl Harbor", "Invasão da Polônia", "Batalha de Stalingrado", "Dia D"],
    correta: 0
  },
  {
    titulo: "Qual grupo de países formava o 'Eixo'?",
    opcoes: ["EUA, Reino Unido e URSS", "Alemanha, Itália e Japão", "França, Brasil e Canadá", "Alemanha, URSS e China"],
    correta: 1
  }
]

export function App() {
  const [etapa, setEtapa] = useState('menu') // 'menu', 'jogo', 'gameover', 'ranking'
  const [perguntaAtual, setPerguntaAtual] = useState(0)
  const [pontos, setPontos] = useState(0)
  
  // Dados do formulário
  const [nome, setNome] = useState('')
  const [escola, setEscola] = useState('')
  
  // Estado do Ranking vindo do Supabase
  const [listaRanking, setListaRanking] = useState([])
  const [carregando, setCarregando] = useState(false)

  // Função para responder cada pergunta
  const responder = (indiceOpcao) => {
    let novosPontos = pontos
    if (indiceOpcao === PERGUNTAS[perguntaAtual].correta) {
      novosPontos += 100 // Ganha 100 pontos por acerto
      setPontos(novosPontos)
    }

    if (perguntaAtual + 1 < PERGUNTAS.length) {
      setPerguntaAtual(perguntaAtual + 1)
    } else {
      setEtapa('gameover')
    }
  }

  // Salvar no Supabase e buscar o Ranking atualizado
  const salvarPontuacao = async (e) => {
    e.preventDefault()
    if (!nome || !escola) return alert("Preencha todos os campos!")

    setCarregando(true)

    // 1. Insere o resultado na tabela 'ranking'
    const { error } = await supabase
      .from('ranking')
      .insert([{ nome, escola, pontos }])

    if (error) {
      console.error("Erro ao salvar:", error)
      alert("Erro ao salvar pontuação.")
    } else {
      await buscarRanking()
      setEtapa('ranking')
    }
    setCarregando(false)
  }

  // Buscar Top 10 do Supabase
  const buscarRanking = async () => {
    setCarregando(true)
    const { data, error } = await supabase
      .from('ranking')
      .select('*')
      .order('pontos', { ascending: false })
      .limit(10)

    if (error) console.error("Erro ao buscar ranking:", error)
    else setListaRanking(data || [])
    
    setCarregando(false)
  }

  const reiniciar = () => {
    setEtapa('menu')
    setPerguntaAtual(0)
    setPontos(0)
    setNome('')
    setEscola('')
  }

  return (
    <div className="container">
      <h1>🪖 Quiz: Segunda Guerra Mundial</h1>

      {/* TELA 1: MENU */}
      {etapa === 'menu' && (
        <div className="card">
          <p>Teste seus conhecimentos históricos e entre para o Ranking das Escolas!</p>
          <button className="btn-main" onClick={() => setEtapa('jogo')}>Iniciar Quiz</button>
          <button className="btn-sec" onClick={() => { buscarRanking(); setEtapa('ranking'); }}>Ver Ranking</button>
        </div>
      )}

      {/* TELA 2: PERGUNTAS DO JOGO */}
      {etapa === 'jogo' && (
        <div className="card">
          <h3>Pergunta {perguntaAtual + 1} de {PERGUNTAS.length}</h3>
          <h2>{PERGUNTAS[perguntaAtual].titulo}</h2>
          <div className="opcoes">
            {PERGUNTAS[perguntaAtual].opcoes.map((opcao, index) => (
              <button key={index} className="btn-opcao" onClick={() => responder(index)}>
                {opcao}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* TELA 3: FIM DE JOGO / CADASTRO */}
      {etapa === 'gameover' && (
        <div className="card">
          <h2>Fim da Partida! 🎉</h2>
          <p className="score">Sua pontuação: <strong>{pontos} pts</strong></p>
          
          <form onSubmit={salvarPontuacao} className="form-ranking">
            <input 
              type="text" 
              placeholder="Seu Nome" 
              value={nome} 
              onChange={(e) => setNome(e.target.value)} 
              required 
            />
            <input 
              type="text" 
              placeholder="Sua Escola" 
              value={escola} 
              onChange={(e) => setEscola(e.target.value)} 
              required 
            />
            <button type="submit" disabled={carregando} className="btn-main">
              {carregando ? "Salvando..." : "Salvar no Ranking"}
            </button>
          </form>
        </div>
      )}

      {/* TELA 4: RANKING DAS ESCOLAS */}
      {etapa === 'ranking' && (
        <div className="card">
          <h2>🏆 Top 10 Melhores Pontuações</h2>
          {carregando ? <p>Carregando ranking...</p> : (
            <table className="tabela-ranking">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Nome</th>
                  <th>Escola</th>
                  <th>Pontos</th>
                </tr>
              </thead>
              <tbody>
                {listaRanking.map((item, index) => (
                  <tr key={item.id}>
                    <td>{index + 1}º</td>
                    <td>{item.nome}</td>
                    <td>{item.escola}</td>
                    <td><strong>{item.pontos}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <button className="btn-sec" onClick={reiniciar}>Voltar ao Menu</button>
        </div>
      )}
    </div>
  )
}

export default App