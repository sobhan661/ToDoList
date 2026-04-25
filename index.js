import express from "express";
import bodyParser from "body-parser";
import pg from "pg";

import { dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const app = express();
const port = 3000;

const db = new pg.Client({
    user: "postgres",
    host: "localhost",
    database: "ToDoSo",
    password: "123",
    port: 5432
});

db.connect();

async function getTodos() {
    let todos = await db.query("SELECT * FROM todos");

    return todos.rows;
}

async function newTodo(userNewTodo) {
    await db.query("INSERT INTO todos (todo_description) VALUES ($1)", [userNewTodo]);
}

async function deleteTodo(todoId) {
    await db.query(`DELETE FROM todos WHERE id = ${todoId}`)
}

async function updateTodo(userUpdateTodo, todoId) {
    await db.query("UPDATE todos SET todo_description = $1 WHERE id = $2", [userUpdateTodo, todoId])
}

app.use(express.static("public"));
app.use(bodyParser.urlencoded({extended: true}));

app.get("/", async (req, res) => {
    const todos = await getTodos();

    res.render(`${__dirname}/views/index.ejs`, {todos});
});

app.post("/newTodo", async (req, res) => {
    try {
        await newTodo(req.body.newTodo);
    } catch(err) {
        console.log(err.stack);
    }

    res.redirect("/");
})

app.post("/deleteTodo", async (req, res) => {
    try {
        await deleteTodo(req.body.todoId);
    } catch(err) {
        console.log(err.stack);
    }

    res.redirect("/");
});

app.post("/updateTodo", async (req, res) => {
    try {
        await updateTodo(req.body.updateTodo, req.body.todoId);

        res.redirect("/");
    } catch(err) {
        console.log(err.stack);
    }
})

app.listen(port, (err) => {
    if(err) throw err.stack;
    console.log(`running on port: ${port}`);
});