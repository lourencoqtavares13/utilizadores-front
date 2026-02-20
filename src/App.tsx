import { useEffect, useState } from "react"
import "./App.css"

type Utilizador = {
  id: number
  name: string
  email: string
  age: number
}

export default function App() {
  const [utilizadores, setUtilizadores] = useState<Utilizador[]>([])
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [age, setAge] = useState(0)
  const [editarId, setEditarId] = useState<number | null>(null)
  const [erro, setErro] = useState("")

  function carregar() {
    setErro("")
    fetch("http://localhost:8080/utilizadores")
      .then(r => {
        if (!r.ok) throw new Error("Erro " + r.status)
        return r.json()
      })
      .then(dados => setUtilizadores(dados))
      .catch(() => setErro("Não foi possível ligar à API. Confirma se o backend está a correr e o CORS."))
  }

  useEffect(() => {
    carregar()
  }, [])

  function guardar(e: React.FormEvent) {
    e.preventDefault()
    setErro("")

    const utilizador = { name, email, age }

    if (editarId === null) {
      fetch("http://localhost:8080/utilizadores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(utilizador)
      })
        .then(r => {
          if (!r.ok) throw new Error()
          carregar()
        })
        .catch(() => setErro("Erro ao registar utilizador."))
    } else {
      fetch(`http://localhost:8080/utilizadores/${editarId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(utilizador)
      })
        .then(r => {
          if (!r.ok) throw new Error()
          setEditarId(null)
          carregar()
        })
        .catch(() => setErro("Erro ao atualizar utilizador."))
    }

    setName("")
    setEmail("")
    setAge(0)
  }

  function apagar(id: number) {
    setErro("")
    fetch(`http://localhost:8080/utilizadores/${id}`, { method: "DELETE" })
      .then(r => {
        if (!r.ok) throw new Error()
        carregar()
      })
      .catch(() => setErro("Erro ao eliminar utilizador."))
  }

  function editar(u: Utilizador) {
    setErro("")
    setEditarId(u.id)
    setName(u.name)
    setEmail(u.email)
    setAge(u.age)
  }

  function cancelar() {
    setEditarId(null)
    setName("")
    setEmail("")
    setAge(0)
    setErro("")
  }

  return (
    <div className="pagina">
      <div className="caixa">
        <h2>Registo de Utilizador</h2>

        <form onSubmit={guardar}>
          <input placeholder="Nome" value={name} onChange={e => setName(e.target.value)} />
          <input placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
          <input type="number" placeholder="Idade" value={age} onChange={e => setAge(Number(e.target.value))} />

          <button type="submit" className="botaoPrincipal">
            {editarId === null ? "Registar" : "Atualizar"}
          </button>

          {editarId !== null && (
            <button type="button" className="botaoCancelar" onClick={cancelar}>
              Cancelar
            </button>
          )}
        </form>

        {erro && <p style={{ color: "white", textAlign: "center" }}>{erro}</p>}

        <h3>Lista de utilizadores</h3>

        <ul className="lista">
          {utilizadores.map(u => (
            <li className="linha" key={u.id}>
              <div className="texto">
                {u.name} — {u.email} (Idade: {u.age})
              </div>

              <div className="acoes">
                <button className="botaoEditar" onClick={() => editar(u)}>
                  Editar
                </button>

                <button className="botaoApagar" onClick={() => apagar(u.id)}>
                  Eliminar
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}