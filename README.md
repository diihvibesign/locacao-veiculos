# AutoGest — Sistema de Locação de Veículos

Aplicação web desenvolvida em **React**, **TypeScript**, **React Router**, **Bootstrap 5** e **JSON Server** para gerenciamento completo de uma locadora de veículos (frota, clientes, manutenções, locações, contratos, vistorias, pagamentos e notas fiscais).

## Autor(a)
- **Nome:** _(Preencha com seu nome completo e matrícula antes da entrega)_

## Tecnologias Utilizadas
- **React + Vite (TypeScript)** — interface SPA com tipagem estática rigorosa (sem uso de `any`).
- **React Router DOM** — navegação entre módulos e rotas dinâmicas (`/locacoes/:id`, `/locacoes/:id/devolucao`, etc.).
- **Bootstrap 5 + Bootstrap Icons** — layout responsivo, grades, tabelas e componentes estilizados.
- **Axios** — consumo da API REST através da camada `src/service/`.
- **JSON Server** — API REST simulada a partir de `db.json` na porta `3001` (além de integração automática via `server.ts` na porta `3000`).

## Estrutura de Pastas
```text
locadora-veiculos/
├── db.json                  # Banco JSON com as 11 coleções do MER
├── package.json             # Dependências e scripts (dev, server, build, lint)
├── server.ts                # Servidor Express + Vite com API REST sobre db.json
├── tsconfig.json            # Configuração TypeScript
├── README.md                # Documentação do projeto
└── src/
    ├── components/          # Componentes reutilizáveis (Button, Input, Select, TextArea, Table<T>, Modal, Alert, Navbar, Card)
    ├── models/              # 11 interfaces/tipos das entidades do MER, estados iniciais e funções auxiliares
    ├── pages/               # Telas agrupadas por funcionalidade (Home, marcas, categorias, modelos, veiculos, manutencoes, clientes, locacoes)
    ├── service/             # api.ts + 11 serviços tipados com CRUD completo
    ├── App.tsx              # Definição das rotas da aplicação
    ├── index.css            # Estilos complementares ao Bootstrap
    └── main.tsx             # Ponto de entrada com BrowserRouter e Bootstrap CSS
```

## Como Executar o Projeto

### 1. Instalar as dependências
```bash
npm install
```

### 2. Executar a API simulada com JSON Server (porta 3001)
```bash
npm run server
```
> Inicia o JSON Server observando `db.json` em `http://localhost:3001`.

### 3. Executar a aplicação web
Em outro terminal:
```bash
npm run dev
```
> A aplicação ficará disponível em `http://localhost:3000`. O servidor embutido (`server.ts`) também expõe `/api/*` lendo e gravando diretamente no mesmo `db.json`, garantindo funcionamento imediato. Caso prefira apontar explicitamente para o JSON Server na porta `3001`, defina `VITE_API_URL=http://localhost:3001` no arquivo `.env`.

### 4. Validar tipagem e build de produção
```bash
npm run lint
npm run build
```

## Requisitos Atendidos
- **Cadastros Básicos (RF01–RF06):** Marcas, Categorias (com valor da diária), Modelos (com `Select` de Marca e Categoria), Veículos (placa e chassi únicos), Manutenções (com histórico por veículo) e Clientes (CPF e CNH únicos).
- **Processo de Locação (RF07–RF13):** Registro de locação com veículo disponível, cálculo automático do valor previsto (`diárias × diária da categoria`), geração automática de Contrato (1:1), Vistoria de Retirada, Devolução com Vistoria de Devolução + recálculo do valor + atualização de `kmRodado`, múltiplos Pagamentos por locação e emissão de Nota Fiscal única (1:0..1).
- **Consultas e Regras de Negócio (RF14–RF16, RN01–RN06):** Filtros por status e cliente em Locações, tela completa de detalhes, situação em tempo real dos veículos (`Disponível`, `Locado`, `Em manutenção`), bloqueio de veículo já locado (RN01), validação de datas (RN02), bloqueio de CNH vencida (RN03), validação de `kmDevolucao >= kmRetirada` (RN04), Nota Fiscal restrita a locações Finalizadas (RN05) e proteção de exclusão com registros dependentes (RN06).

## Prints das Principais Telas
_(Adicione aqui os prints das telas do Painel Inicial, Listagem de Veículos, Nova Locação e Detalhes da Locação antes de submeter no AVA.)_
