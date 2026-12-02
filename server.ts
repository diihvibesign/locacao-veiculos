import express, { type Request, type Response } from "express";
import fs from "fs";
import path from "path";
import { createServer as createViteServer } from "vite";

type EntityRecord = {
  id: string;
  [key: string]: unknown;
};

type DatabaseSchema = Record<string, EntityRecord[]>;

const DB_FILE = path.resolve(process.cwd(), "db.json");
const ALLOWED_COLLECTIONS = new Set([
  "marcas",
  "categorias",
  "modelos",
  "veiculos",
  "manutencoes",
  "clientes",
  "locacoes",
  "contratos",
  "vistorias",
  "pagamentos",
  "notasFiscais",
]);

function readDatabase(): DatabaseSchema {
  const raw = fs.readFileSync(DB_FILE, "utf-8");
  return JSON.parse(raw) as DatabaseSchema;
}

function writeDatabase(db: DatabaseSchema): void {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf-8");
}

function generateNextId(items: EntityRecord[]): string {
  const numericIds = items
    .map((item) => Number(item.id))
    .filter((num) => Number.isInteger(num) && num > 0);
  const maxId = numericIds.length > 0 ? Math.max(...numericIds) : 0;
  return String(maxId + 1);
}

async function startServer(): Promise<void> {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  const apiRouter = express.Router();

  apiRouter.get("/:collection", (req: Request, res: Response) => {
    const collection = String(req.params.collection);
    if (!ALLOWED_COLLECTIONS.has(collection)) {
      res.status(404).json({ message: `Coleção '${collection}' não encontrada.` });
      return;
    }

    const db = readDatabase();
    let records = db[collection] ?? [];

    const queryEntries = Object.entries(req.query);
    if (queryEntries.length > 0) {
      records = records.filter((item) =>
        queryEntries.every(([key, value]) => {
          if (value === undefined) return true;
          return String(item[key] ?? "") === String(value);
        })
      );
    }

    res.json(records);
  });

  apiRouter.get("/:collection/:id", (req: Request, res: Response) => {
    const collection = String(req.params.collection);
    const id = String(req.params.id);
    if (!ALLOWED_COLLECTIONS.has(collection)) {
      res.status(404).json({ message: `Coleção '${collection}' não encontrada.` });
      return;
    }

    const db = readDatabase();
    const record = (db[collection] ?? []).find((item) => String(item.id) === id);
    if (!record) {
      res.status(404).json({ message: "Registro não encontrado." });
      return;
    }

    res.json(record);
  });

  apiRouter.post("/:collection", (req: Request, res: Response) => {
    const collection = String(req.params.collection);
    if (!ALLOWED_COLLECTIONS.has(collection)) {
      res.status(404).json({ message: `Coleção '${collection}' não encontrada.` });
      return;
    }

    const db = readDatabase();
    const records = db[collection] ?? [];
    const payload = req.body as Record<string, unknown>;
    const id =
      typeof payload.id === "string" && payload.id.trim() !== ""
        ? payload.id.trim()
        : generateNextId(records);

    const created: EntityRecord = { ...payload, id };
    db[collection] = [...records, created];
    writeDatabase(db);

    res.status(201).json(created);
  });

  apiRouter.put("/:collection/:id", (req: Request, res: Response) => {
    const collection = String(req.params.collection);
    const id = String(req.params.id);
    if (!ALLOWED_COLLECTIONS.has(collection)) {
      res.status(404).json({ message: `Coleção '${collection}' não encontrada.` });
      return;
    }

    const db = readDatabase();
    const records = db[collection] ?? [];
    const index = records.findIndex((item) => String(item.id) === id);
    if (index === -1) {
      res.status(404).json({ message: "Registro não encontrado." });
      return;
    }

    const payload = req.body as Record<string, unknown>;
    const updated: EntityRecord = { ...payload, id };
    records[index] = updated;
    db[collection] = records;
    writeDatabase(db);

    res.json(updated);
  });

  apiRouter.patch("/:collection/:id", (req: Request, res: Response) => {
    const collection = String(req.params.collection);
    const id = String(req.params.id);
    if (!ALLOWED_COLLECTIONS.has(collection)) {
      res.status(404).json({ message: `Coleção '${collection}' não encontrada.` });
      return;
    }

    const db = readDatabase();
    const records = db[collection] ?? [];
    const index = records.findIndex((item) => String(item.id) === id);
    if (index === -1) {
      res.status(404).json({ message: "Registro não encontrado." });
      return;
    }

    const payload = req.body as Record<string, unknown>;
    const updated: EntityRecord = { ...records[index], ...payload, id };
    records[index] = updated;
    db[collection] = records;
    writeDatabase(db);

    res.json(updated);
  });

  apiRouter.delete("/:collection/:id", (req: Request, res: Response) => {
    const collection = String(req.params.collection);
    const id = String(req.params.id);
    if (!ALLOWED_COLLECTIONS.has(collection)) {
      res.status(404).json({ message: `Coleção '${collection}' não encontrada.` });
      return;
    }

    const db = readDatabase();
    const records = db[collection] ?? [];
    const index = records.findIndex((item) => String(item.id) === id);
    if (index === -1) {
      res.status(404).json({ message: "Registro não encontrado." });
      return;
    }

    const [removed] = records.splice(index, 1);
    db[collection] = records;
    writeDatabase(db);

    res.json(removed);
  });

  app.use("/api", apiRouter);

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Servidor AutoGest em execução em http://localhost:${PORT}`);
  });
}

startServer().catch((err: unknown) => {
  console.error("Erro ao iniciar servidor:", err);
  process.exit(1);
});
