# Spec Delta

## ADDED Requirements

### Requirement: Tipo único o por elemento
La lista de picks MUST tener un interruptor entre un solo tipo para todos los elementos (por defecto) y un tipo por elemento. Con tipo único MUST valer el más repetido entre los picks y, si empatan, el primero; al pasar a un tipo por elemento todos MUST conservar ese tipo. Los picks nuevos MUST heredar el tipo común. El mensaje único y el tipo único MUST escribirse al pie de la lista, con el foco en el mensaje.

#### Scenario: Tipo único por defecto
- **WHEN** hay dos picks y se abre la lista
- **THEN** hay un solo selector de tipo, al pie

#### Scenario: Gana el más repetido
- **WHEN** los tipos son pregunta, normal y normal y se pasa a tipo único
- **THEN** los tres quedan en normal

#### Scenario: Foco en el mensaje
- **WHEN** se abre la lista con mensaje único
- **THEN** el campo del mensaje tiene el foco

### Requirement: Origen de los picks múltiples
Cada pick de un multi-pick MUST recibir su archivo y línea al resolverse y mostrarlos en la lista y en su caja.

#### Scenario: Archivo resuelto
- **WHEN** el servidor encuentra el archivo de un pick ya marcado
- **THEN** la lista muestra el archivo y la línea
