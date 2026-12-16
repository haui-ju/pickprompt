# Flujo del multi-pick y de su respuesta

Diseño previo al código. Describe cómo se envía un multi-pick, qué ve el usuario al responder Claude y cuándo hay "Seguir preguntando". Las dos fases son la **tanda** (todo en un evento) y la **cola** (un evento por pick).

## 1. Cómo se envía

```mermaid
flowchart TD
  A["Activar multi-pick"] --> B["La lista de picks se abre sola"]
  B --> C["Elegir elementos: cada uno es un borrador con su pin numerado"]
  C --> D{"Un mensaje por elemento?"}
  D -- "No (por defecto)" --> E["Un mensaje y un tipo para todos"]
  D -- "Si" --> F["Mensaje, tipo y posicion por pick"]
  F --> G{"Enviar en cola?"}
  G -- "No (por defecto)" --> H["Enviar tanda completa"]
  G -- "Si" --> I["Enviar en cola"]
  E --> H
  H --> J["1 evento con N picks"]
  I --> K["N eventos: uno por pick, en orden"]
  J --> L(["FASE TANDA"])
  K --> M(["FASE COLA"])
```

| Camino | Opciones | Eventos que se envían |
| --- | --- | --- |
| Tanda con mensaje único | `Un mensaje por elemento` apagado | 1, con el mensaje en `prompt` y los picks sin texto |
| Tanda con mensaje por elemento | `Un mensaje por elemento` encendido, `Enviar en cola` apagado | 1, con un mensaje, tipo y posición por pick |
| Cola | Ambos encendidos | N, uno por pick, cada uno como un pedido independiente |

## 2. Qué ve el usuario al responder Claude

Decidido con el usuario: la tanda responde en el hilo con chat, y la cola en la tarjeta, sin chat.

```mermaid
flowchart LR
  subgraph TANDA["FASE TANDA: 1 evento con N picks"]
    T1["Claude responde una vez"] --> T2["Marcas numeradas: hecho o error por pick"]
    T2 --> T3["Historial: 1 entrada, picks numerados, estado partial si unos fallan"]
    T3 --> T4["Hilo de respuesta con Seguir preguntando, junto a la caja que engloba los picks"]
  end
  subgraph COLA["FASE COLA: N eventos, uno por pick"]
    C1["Cada pick tiene su cola, su respuesta y su reintento"] --> C2["Marca y historial por pick"]
    C2 --> C3["Tarjeta de resultado, sin hilo y sin Seguir preguntando"]
  end
```

| Fase | Antes | Ahora |
| --- | --- | --- |
| Tanda | Tarjeta de resultado, sin hilo ni chat; solo se podía descartar | Hilo de respuesta como el del pick normal: movible, con `Seguir preguntando`, anclado a la caja que engloba todos los picks. Las marcas numeradas se mantienen |
| Cola | Cada respuesta abría el hilo del pick con `Seguir preguntando` | Cada respuesta se ve en la tarjeta de resultado, sin hilo ni chat: cada pick es un pedido independiente |

## 3. Seguir preguntando después de una tanda

```mermaid
sequenceDiagram
  actor U as Usuario
  participant P as Panel
  participant S as Servidor
  participant C as Claude

  U->>P: Envia la tanda (1 evento, N picks)
  P->>S: Evento con N picks
  S->>C: Entrega el evento
  C->>S: Responde una vez (estado por pick)
  S->>P: Respuesta de la tanda
  P->>P: Marcas numeradas y hilo anclado al conjunto
  U->>P: Escribe en Seguir preguntando
  P->>S: Evento normal, replyTo = id de la tanda, elemento ancla = primer pick
  S->>C: Entrega el seguimiento
  C->>S: Responde con el contexto de la tanda
  S->>P: La respuesta se anade al hilo
```

## 4. Decisiones y puntos abiertos

- **Ancla del hilo.** Se coloca junto a la caja que engloba todos los picks de la tanda; esa caja solo posiciona el panel.
- **Elemento del seguimiento.** El hilo guarda un elemento y un objetivo. En una tanda serían los del primer pick, y Claude recibe además `replyTo`, así que ve la tanda completa en su historial. Un seguimiento no puede apuntar a otro elemento distinto del primero salvo que el usuario lo diga en el texto.
- **Cola sin chat.** Antes la cola abría el hilo con chat, porque cada evento se trataba como un pick normal. Ahora su respuesta se ve en la tarjeta de resultado, y F3.19 se reescribió para decirlo.
- **Sin cambios:** el envío, el historial, las marcas, los reintentos y el protocolo del servidor.
