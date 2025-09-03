import express from "express"
import cors from "cors"
import { promises as fs } from "node:fs"

const PORT = 3333
const DATABASE_URL = "./database/base_dados.json"
const app = express()

app.use(cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true
}))
app.use(express.json())

// GET /usuarios/:id/cursos
// → Retorna os cursos em que o usuário com :id está matriculado.
app.get("/usuarios/:id/cursos", async (req, res) => {
    try {
        const idUsuario = parseInt(req.params.id)

        const data = await fs.readFile(DATABASE_URL, "utf-8")
        const dados = JSON.parse(data)

        const user = dados.usuarios.find(u => u.id === idUsuario)

        if (!user || user.tipo !== "estudante") {
            return res.status(404).json({ mensagem: "Usuário não encontrado ou não é estudante" })
        }

        const cursos = dados.cursos.filter(curso => user.cursos_matriculados.includes(curso.id))
        res.status(200).json(cursos)

    } catch (error) {
        res.status(500).json({ mensagem: "Erro interno no servidor!" })
    }
})

// GET /cursos/:id/duracao-total
// → Retorna a duração total das aulas do curso.
app.get("/cursos/:id/duracao-total", async (req, res) => {
    try {
        const idCurso = parseInt(req.params.id)

        const data = await fs.readFile(DATABASE_URL, "utf-8")
        const dados = JSON.parse(data)

        const curso = dados.cursos.find(c => c.id === idCurso)
        if (!curso) {
            return res.status(404).json({ mensagem: "Curso não encontrado ou não existe!" })
        }
        const duracaoTotal = curso.aulas.reduce((d, aula) => d + aula.duracao_minutos, 0)
        res.status(200).json({ ID_do_curso: idCurso, Duracao_total: duracaoTotal })

    } catch (error) {
        res.status(500).json({ mensagem: "Erro interno no servidor" })
    }
})

// GET /instrutores/:id/quantidade-cursos
// → Retorna o número de cursos criados pelo instrutor.
app.get("/instrutores/:id/quantidade-cursos", async (req, res) => {
    try {
        const idInstrutor = parseInt(req.params.id)

        const data = await fs.readFile(DATABASE_URL, "utf-8")
        const dados = JSON.parse(data)

        const instrutor = dados.instrutores.find(i => i.id === idInstrutor)
        if (!instrutor) {
            return res.status(404).json({ mensagem: "Instrutor não encontrado ou não existe!" })
        }

        const quantidadeCursos = dados.usuarios.filter(c => c.cursos)
        res.status(200).json(idInstrutor, quantidadeCursos)
    } catch (error) {
        res.status(500).json({ mensagem: "Erro interno no servidor" })
    }
})

// GET /instrutores
// → Retorna todos os usuários do tipo "instrutor".
app.get("/instrutores", async (req, res) => {
    try {
        const data = await fs.readFile(DATABASE_URL, "utf-8")
        const dados = JSON.parse(data)

        const instrutores = dados.usuarios.filter(u => u.tipo === "instrutor")

        res.status(200).json(instrutores)

    } catch (error) {
        res.status(500).json({ mensage: "Erro interno no servidor" })
    }
})

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta: ${PORT}`)
})