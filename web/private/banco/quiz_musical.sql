--
-- PostgreSQL database dump unificado: esquema, dados e confirmação de e-mail (RF02)
--


-- Restaure em um banco vazio (PostgreSQL / pgAdmin Query Tool).
-- Dumped from database version 18.3
-- Dumped by pg_dump version 18.3

BEGIN;

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: alternativa; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.alternativa (
    id integer NOT NULL,
    id_musica integer NOT NULL,
    id_compasso integer NOT NULL
);


ALTER TABLE public.alternativa OWNER TO postgres;

--
-- Name: alternativa_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.alternativa_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.alternativa_id_seq OWNER TO postgres;

--
-- Name: alternativa_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.alternativa_id_seq OWNED BY public.alternativa.id;


--
-- Name: compasso; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.compasso (
    id integer NOT NULL,
    formula character varying(10) NOT NULL
);


ALTER TABLE public.compasso OWNER TO postgres;

--
-- Name: compasso_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.compasso_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.compasso_id_seq OWNER TO postgres;

--
-- Name: compasso_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.compasso_id_seq OWNED BY public.compasso.id;


--
-- Name: fase; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.fase (
    id integer NOT NULL,
    id_nivel integer NOT NULL,
    nome character varying(100) NOT NULL,
    ordem integer NOT NULL,
    tempo_limite integer DEFAULT 30 NOT NULL,
    pontuacao_maxima integer DEFAULT 100 NOT NULL,
    CONSTRAINT ck_fase_pontuacao CHECK ((pontuacao_maxima >= 0)),
    CONSTRAINT ck_fase_tempo CHECK ((tempo_limite > 0))
);


ALTER TABLE public.fase OWNER TO postgres;

--
-- Name: fase_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.fase_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.fase_id_seq OWNER TO postgres;

--
-- Name: fase_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.fase_id_seq OWNED BY public.fase.id;


--
-- Name: musica; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.musica (
    id integer NOT NULL,
    id_fase integer NOT NULL,
    id_compasso integer NOT NULL,
    nome character varying(100) NOT NULL,
    enunciado text NOT NULL,
    partitura character varying(255) NOT NULL,
    audio character varying(255),
    ordem integer NOT NULL
);


ALTER TABLE public.musica OWNER TO postgres;

--
-- Name: musica_backup; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.musica_backup (
    id integer,
    id_fase integer,
    id_compasso integer,
    nome character varying(100),
    enunciado text,
    partitura character varying(255),
    audio character varying(255),
    ordem integer
);


ALTER TABLE public.musica_backup OWNER TO postgres;

--
-- Name: musica_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.musica_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.musica_id_seq OWNER TO postgres;

--
-- Name: musica_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.musica_id_seq OWNED BY public.musica.id;


--
-- Name: nivel; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.nivel (
    id integer NOT NULL,
    nome character varying(30) NOT NULL
);


ALTER TABLE public.nivel OWNER TO postgres;

--
-- Name: nivel_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.nivel_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.nivel_id_seq OWNER TO postgres;

--
-- Name: nivel_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.nivel_id_seq OWNED BY public.nivel.id;


--
-- Name: progresso_fase; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.progresso_fase (
    id integer NOT NULL,
    id_usuario integer NOT NULL,
    id_fase integer NOT NULL,
    concluida boolean DEFAULT false NOT NULL,
    pontuacao integer DEFAULT 0 NOT NULL,
    tempo_gasto integer,
    data_conclusao timestamp without time zone,
    CONSTRAINT ck_progresso_pontuacao CHECK ((pontuacao >= 0)),
    CONSTRAINT ck_progresso_tempo CHECK (((tempo_gasto IS NULL) OR (tempo_gasto >= 0)))
);


ALTER TABLE public.progresso_fase OWNER TO postgres;

--
-- Name: progresso_fase_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.progresso_fase_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.progresso_fase_id_seq OWNER TO postgres;

--
-- Name: progresso_fase_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.progresso_fase_id_seq OWNED BY public.progresso_fase.id;


--
-- Name: usuarios; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.usuarios (
    id integer NOT NULL,
    nome character varying(100) NOT NULL,
    email character varying(100) NOT NULL,
    senha_hash character varying(255),
    google_id character varying(255),
    data_nascimento date,
    data_criacao timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    tutorial_concluido boolean DEFAULT false NOT NULL,
    email_verificado boolean DEFAULT false NOT NULL,
    token_verificacao character varying(64),
    email_verificacao_enviado_em timestamp with time zone
);


ALTER TABLE public.usuarios OWNER TO postgres;

--
-- Name: usuarios_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.usuarios_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.usuarios_id_seq OWNER TO postgres;

--
-- Name: usuarios_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.usuarios_id_seq OWNED BY public.usuarios.id;


--
-- Name: alternativa id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.alternativa ALTER COLUMN id SET DEFAULT nextval('public.alternativa_id_seq'::regclass);


--
-- Name: compasso id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.compasso ALTER COLUMN id SET DEFAULT nextval('public.compasso_id_seq'::regclass);


--
-- Name: fase id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.fase ALTER COLUMN id SET DEFAULT nextval('public.fase_id_seq'::regclass);


--
-- Name: musica id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.musica ALTER COLUMN id SET DEFAULT nextval('public.musica_id_seq'::regclass);


--
-- Name: nivel id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.nivel ALTER COLUMN id SET DEFAULT nextval('public.nivel_id_seq'::regclass);


--
-- Name: progresso_fase id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.progresso_fase ALTER COLUMN id SET DEFAULT nextval('public.progresso_fase_id_seq'::regclass);


--
-- Name: usuarios id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuarios ALTER COLUMN id SET DEFAULT nextval('public.usuarios_id_seq'::regclass);


--
-- Data for Name: alternativa; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.alternativa (id, id_musica, id_compasso) VALUES
    ('1', '1', '1'),
    ('2', '1', '2'),
    ('3', '1', '3'),
    ('4', '1', '4'),
    ('5', '2', '1'),
    ('6', '2', '2'),
    ('7', '2', '3'),
    ('8', '2', '4'),
    ('9', '3', '1'),
    ('10', '3', '2'),
    ('11', '3', '3'),
    ('12', '3', '4'),
    ('13', '4', '1'),
    ('14', '4', '2'),
    ('15', '4', '3'),
    ('16', '4', '4'),
    ('17', '5', '1'),
    ('18', '5', '2'),
    ('19', '5', '3'),
    ('20', '5', '4'),
    ('21', '6', '1'),
    ('22', '6', '2'),
    ('24', '6', '4'),
    ('26', '6', '6'),
    ('27', '7', '1'),
    ('28', '7', '2'),
    ('30', '7', '4'),
    ('32', '7', '6'),
    ('33', '8', '1'),
    ('34', '8', '2'),
    ('36', '8', '4'),
    ('38', '8', '6'),
    ('39', '9', '1'),
    ('40', '9', '2'),
    ('42', '9', '4'),
    ('44', '9', '6'),
    ('45', '10', '1'),
    ('46', '10', '2'),
    ('48', '10', '4'),
    ('50', '10', '6');


--
-- Data for Name: compasso; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.compasso (id, formula) VALUES
    ('1', '2/4'),
    ('2', '3/4'),
    ('3', '4/4'),
    ('4', '6/8'),
    ('5', '9/8'),
    ('6', '12/8');


--
-- Data for Name: fase; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.fase (id, id_nivel, nome, ordem, tempo_limite, pontuacao_maxima) VALUES
    ('1', '1', 'Primeiro Compasso', '1', '30', '100'),
    ('2', '1', 'TrÃªs Tempos', '2', '30', '100'),
    ('3', '1', 'Quatro Tempos', '3', '25', '100'),
    ('4', '1', 'AtenÃ§Ã£o ao Ritmo', '4', '25', '100'),
    ('5', '1', 'Desafio do Iniciante', '5', '20', '100'),
    ('6', '2', 'Pulso Composto', '1', '30', '100'),
    ('8', '2', 'SubdivisÆo Tern ria', '3', '30', '100'),
    ('9', '2', 'Dois Tempos', '4', '30', '100'),
    ('10', '2', 'Desafio Intermedi rio', '5', '30', '100'),
    ('7', '2', 'Trˆs Tempos', '2', '30', '100'),
    ('11', '3', 'Fase Final', '1', '20', '100');


--
-- Data for Name: musica; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.musica (id, id_fase, id_compasso, nome, enunciado, partitura, audio, ordem) VALUES
    ('7', '7', '2', 'Três Tempos', 'Somando a pausa inicial de colcheia com as notas seguintes, cada compasso desta melodia preenche exatamente três tempos de semínima. Qual é a fórmula de compasso?', 'partituras/intermediario/fase_02.png', 'musicas/intermediario/fase_02.mp3', '1'),
    ('1', '1', '1', 'Primeiro Compasso', 'Observe a partitura e identifique a fórmula de compasso utilizada.', 'partituras/iniciante/fase_01.png', 'musicas/iniciante/fase_01.mp3', '1'),
    ('2', '2', '2', 'Três Tempos', 'No 8º compasso, o violino sustenta uma mínima pontuada (2 + 1 tempo) até o fim da música. Como essa nota preenche o compasso inteiro, qual é a fórmula de compasso desta valsa?', 'partituras/iniciante/fase_02.png', 'musicas/iniciante/fase_02.mp3', '1'),
    ('4', '4', '2', 'Atenção ao Ritmo', 'Analisando os acordes da clave de sol e a nota grave da clave de fá no piano, qual é a fórmula de compasso dessa música?', 'partituras/iniciante/fase_04.png', 'musicas/iniciante/fase_04.mp3', '1'),
    ('5', '5', '4', 'Desafio do Iniciante', 'Observando os grupos de colcheias ligadas de 3 em 3 na flauta e o balanço do acompanhamento no piano, qual é a fórmula de compasso dessa música?', 'partituras/iniciante/fase_05.png', 'musicas/iniciante/fase_05.mp3', '1'),
    ('6', '6', '4', 'Pulso Composto', 'No violoncelo, a pulsação é mantida por semínimas pontuadas que se dividem em dois pulsos compostos por compasso. Qual é a fórmula de compasso que rege este trecho?', 'partituras/intermediario/fase_01.png', 'musicas/intermediario/fase_01.mp3', '1'),
    ('3', '3', '3', 'Quatro Tempos', 'Olhando o violino no 5º compasso (que tem 2 mínimas de 2 tempos cada), qual é a nova fórmula de compasso que rege essa parte?', 'partituras/iniciante/fase_03.png', 'musicas/iniciante/fase_03.mp3', '1'),
    ('8', '8', '6', 'Subdivisão Ternária', 'Cada compasso desta partitura estende-se por quatro grandes impulsos de subdivisão ternária. Qual é a fórmula de compasso?', 'partituras/intermediario/fase_03.png', 'musicas/intermediario/fase_03.mp3', '1'),
    ('9', '9', '1', 'Dois Tempos', 'Observando a disposição dos compassos curtos nesta pauta para violino e violoncelo, qual fórmula restringe rigorosamente o espaço de cada divisão a apenas dois tempos de semínima?', 'partituras/intermediario/fase_04.png', 'musicas/intermediario/fase_04.mp3', '1'),
    ('10', '10', '6', 'Desafio Intermediário', 'Observando o balanceamento dinâmico entre a Flauta e o Violoncelo nesta pauta, identifique a proporção estrutural que rege os compassos, onde cada tempo principal abriga uma subdivisão ternária rigorosa. Qual é a fórmula de compasso deste trecho?', 'partituras/intermediario/fase_05.png', 'musicas/intermediario/fase_05.mp3', '1'),
    ('13', '11', '6', 'Fase Final', 'Ouça atentamente o trecho musical e identifique a fórmula de compasso correspondente à sua organização rítmica.', 'partituras/avancado/fase_final.png', 'musicas/avancado/fase_final.mp3', '1');


--
-- Data for Name: musica_backup; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.musica_backup (id, id_fase, id_compasso, nome, enunciado, partitura, audio, ordem) VALUES
    ('1', '1', '1', 'Primeiro Compasso', 'Observe a partitura e identifique a fÃ³rmula de compasso utilizada.', 'partituras/iniciante/fase_01.png', 'musicas/iniciante/fase_01.mp3', '1'),
    ('2', '2', '2', 'TrÃªs Tempos', 'No 8§ compasso, o violino sustenta uma m¡nima pontuada (2 + 1 tempo) at‚ o fim da m£sica. Como essa nota preenche o compasso inteiro, qual ‚ a f¢rmula de compasso desta valsa?', 'partituras/iniciante/fase_02.png', 'musicas/iniciante/fase_02.mp3', '1'),
    ('3', '3', '3', 'Quatro Tempos', 'Olhando o violoncelo no 5§ compasso (que tem 2 m¡nimas de 2 tempos cada), qual ‚ a nova f¢rmula de compasso que rege essa parte?', 'partituras/iniciante/fase_03.png', 'musicas/iniciante/fase_03.mp3', '1'),
    ('4', '4', '2', 'AtenÃ§Ã£o ao Ritmo', 'Analisando os acordes da clave de sol e a nota grave da clave de f  no piano, qual ‚ a f¢rmula de compasso dessa m£sica?', 'partituras/iniciante/fase_04.png', 'musicas/iniciante/fase_04.mp3', '1'),
    ('5', '5', '4', 'Desafio do Iniciante', 'Observando os grupos de colcheias ligadas de 3 em 3 na flauta e o balan‡o do acompanhamento no piano, qual ‚ a f¢rmula de compasso dessa m£sica?', 'partituras/iniciante/fase_05.png', 'musicas/iniciante/fase_05.mp3', '1');


--
-- Data for Name: nivel; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.nivel (id, nome) VALUES
    ('1', 'Iniciante'),
    ('2', 'Intermediário'),
    ('3', 'Avançado');


--
-- Data for Name: progresso_fase; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.progresso_fase (id, id_usuario, id_fase, concluida, pontuacao, tempo_gasto, data_conclusao) VALUES
    ('23', '5', '1', 't', '100', '4', '2026-10-12 18:16:35.889459'),
    ('42', '11', '1', 't', '100', '3', '2026-11-22 21:57:41.01686'),
    ('43', '11', '2', 't', '100', '2', '2026-11-22 21:57:51.004326'),
    ('44', '11', '3', 't', '100', '2', '2026-11-22 21:58:00.652037'),
    ('82', '3', '10', 't', '100', '3', '2026-12-04 15:30:31.05062'),
    ('5', '3', '5', 't', '100', '3', '2026-10-02 17:56:49.684936'),
    ('4', '3', '4', 't', '100', '2', '2026-10-18 21:49:55.568862'),
    ('93', '3', '11', 't', '100', '3', '2026-12-04 16:02:58.37522'),
    ('1', '3', '1', 't', '100', '1', '2026-12-04 12:10:27.109713'),
    ('2', '3', '2', 't', '100', '2', '2026-10-03 19:10:23.979378'),
    ('3', '3', '3', 't', '100', '2', '2026-10-10 15:19:30.639319'),
    ('31', '3', '6', 't', '100', '2', '2026-12-04 14:01:59.402134'),
    ('32', '3', '7', 't', '100', '2', '2026-12-04 14:02:07.417912'),
    ('33', '3', '8', 't', '100', '2', '2026-12-04 12:12:39.337495'),
    ('34', '3', '9', 't', '100', '2', '2026-12-04 14:02:46.079939');


--
-- Data for Name: usuarios; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.usuarios (id, nome, email, senha_hash, google_id, data_nascimento, data_criacao, tutorial_concluido) VALUES
    ('5', 'J. Pedro', 'jp.cine2003@gmail.com', NULL, 'zmKObJs7ybUmM6Ts8pP8kw0ziHh1', NULL, '2026-09-18 18:25:49.024811', 't'),
    ('6', 'Joao Rocha', 'joaorochagomes2003@gmail.com', '$2y$10$Xm6fYQ52PEbzp6d0sX6Fm.YHCcHn/o2uy9JJqAN1EIfF6geQjhqzK', '6x0YaSL87GeUXZ7nO3ZF04Jv7yP2', '2003-08-04', '2026-11-20 17:08:00.479006', 't'),
    ('3', 'Joao Pedro Rocha Gomes', 'jpr.gomes2003@gmail.com', NULL, 'XroWYtIqOnNQGQqre2gIgRf5KsV2', NULL, '2026-08-14 15:20:05.236025', 't'),
    ('11', 'JP_TESTE', 'jpgatao100@gmail.com', NULL, 'KAsOeExyztPyoDP6fSn2iY4SpI13', NULL, '2026-11-21 17:08:38.680004', 't');


--
-- Name: alternativa_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.alternativa_id_seq', 70, true);


--
-- Name: compasso_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.compasso_id_seq', 6, true);


--
-- Name: fase_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.fase_id_seq', 11, true);


--
-- Name: musica_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.musica_id_seq', 13, true);


--
-- Name: nivel_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.nivel_id_seq', 3, true);


--
-- Name: progresso_fase_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.progresso_fase_id_seq', 101, true);


--
-- Name: usuarios_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.usuarios_id_seq', 11, true);


--
-- Name: alternativa alternativa_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.alternativa
    ADD CONSTRAINT alternativa_pkey PRIMARY KEY (id);


--
-- Name: compasso compasso_formula_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.compasso
    ADD CONSTRAINT compasso_formula_key UNIQUE (formula);


--
-- Name: compasso compasso_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.compasso
    ADD CONSTRAINT compasso_pkey PRIMARY KEY (id);


--
-- Name: fase fase_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.fase
    ADD CONSTRAINT fase_pkey PRIMARY KEY (id);


--
-- Name: musica musica_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.musica
    ADD CONSTRAINT musica_pkey PRIMARY KEY (id);


--
-- Name: nivel nivel_nome_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.nivel
    ADD CONSTRAINT nivel_nome_key UNIQUE (nome);


--
-- Name: nivel nivel_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.nivel
    ADD CONSTRAINT nivel_pkey PRIMARY KEY (id);


--
-- Name: progresso_fase progresso_fase_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.progresso_fase
    ADD CONSTRAINT progresso_fase_pkey PRIMARY KEY (id);


--
-- Name: alternativa uk_alternativa_musica_compasso; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.alternativa
    ADD CONSTRAINT uk_alternativa_musica_compasso UNIQUE (id_musica, id_compasso);


--
-- Name: fase uk_fase_nivel_ordem; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.fase
    ADD CONSTRAINT uk_fase_nivel_ordem UNIQUE (id_nivel, ordem);


--
-- Name: musica uk_musica_fase_ordem; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.musica
    ADD CONSTRAINT uk_musica_fase_ordem UNIQUE (id_fase, ordem);


--
-- Name: progresso_fase uk_progresso_usuario_fase; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.progresso_fase
    ADD CONSTRAINT uk_progresso_usuario_fase UNIQUE (id_usuario, id_fase);


--
-- Name: usuarios usuarios_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_email_key UNIQUE (email);


--
-- Name: usuarios usuarios_google_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_google_id_key UNIQUE (google_id);


--
-- Name: usuarios usuarios_nome_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_nome_key UNIQUE (nome);


--
-- Name: usuarios usuarios_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_pkey PRIMARY KEY (id);


--
-- Name: idx_alternativa_compasso; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_alternativa_compasso ON public.alternativa USING btree (id_compasso);


--
-- Name: idx_alternativa_musica; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_alternativa_musica ON public.alternativa USING btree (id_musica);


--
-- Name: idx_fase_nivel; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_fase_nivel ON public.fase USING btree (id_nivel);


--
-- Name: idx_musica_compasso; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_musica_compasso ON public.musica USING btree (id_compasso);


--
-- Name: idx_musica_fase; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_musica_fase ON public.musica USING btree (id_fase);


--
-- Name: idx_progresso_fase; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_progresso_fase ON public.progresso_fase USING btree (id_fase);


--
-- Name: idx_progresso_usuario; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_progresso_usuario ON public.progresso_fase USING btree (id_usuario);


--
-- Name: alternativa fk_alternativa_compasso; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.alternativa
    ADD CONSTRAINT fk_alternativa_compasso FOREIGN KEY (id_compasso) REFERENCES public.compasso(id);


--
-- Name: alternativa fk_alternativa_musica; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.alternativa
    ADD CONSTRAINT fk_alternativa_musica FOREIGN KEY (id_musica) REFERENCES public.musica(id) ON DELETE CASCADE;


--
-- Name: fase fk_fase_nivel; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.fase
    ADD CONSTRAINT fk_fase_nivel FOREIGN KEY (id_nivel) REFERENCES public.nivel(id) ON DELETE CASCADE;


--
-- Name: musica fk_musica_compasso; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.musica
    ADD CONSTRAINT fk_musica_compasso FOREIGN KEY (id_compasso) REFERENCES public.compasso(id);


--
-- Name: musica fk_musica_fase; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.musica
    ADD CONSTRAINT fk_musica_fase FOREIGN KEY (id_fase) REFERENCES public.fase(id) ON DELETE CASCADE;


--
-- Name: progresso_fase fk_progresso_fase; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.progresso_fase
    ADD CONSTRAINT fk_progresso_fase FOREIGN KEY (id_fase) REFERENCES public.fase(id) ON DELETE CASCADE;


--
-- Name: progresso_fase fk_progresso_usuario; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.progresso_fase
    ADD CONSTRAINT fk_progresso_usuario FOREIGN KEY (id_usuario) REFERENCES public.usuarios(id) ON DELETE CASCADE;


--
-- RF02: contas presentes no dump anterior à verificação de e-mail mantêm seu acesso.
-- Novos cadastros continuam com email_verificado = FALSE por padrão.
--
UPDATE public.usuarios SET email_verificado = TRUE;

CREATE UNIQUE INDEX idx_usuarios_token_verificacao
    ON public.usuarios USING btree (token_verificacao)
    WHERE token_verificacao IS NOT NULL;

COMMIT;

--
-- PostgreSQL database dump complete
--
