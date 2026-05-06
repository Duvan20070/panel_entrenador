/**
 * SERVIDOR NODE.JS PARA EL MÓDULO DE ANÁLISIS IA DE VOLLEYAI
 * Autor: VolleyAI Team
 * Descripción: API que procesa mensajes de chat con IA especializada en voleibol
 */

// ==================== IMPORTACIONES ====================
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const axios = require('axios');

// Cargar variables de entorno
dotenv.config();

// ==================== CONFIGURACIÓN INICIAL ====================
const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.OPENAI_API_KEY;
const SIMULATION_MODE = process.env.SIMULATION_MODE === 'true' || !API_KEY;

// Middlewares
app.use(cors()); // Permitir peticiones del frontend
app.use(express.json()); // Parsear JSON
app.use(express.static(__dirname)); // Servir archivos estáticos

// ==================== CONTEXTO DEL USUARIO ====================
// Este contexto se mantiene en memoria y puede personalizarse por usuario en producción
let userContext = {
    edad: 18,
    nivel: "intermedio",     // Principiante, Intermedio, Avanzado, Profesional
    posicion: "armador",     // Armador, Opuesto, Punta, Central, Líbero
    objetivo: "mejorar salto",
    experiencia: 2,          // Años de experiencia
    altura: 185,             // cm
    peso: 75                 // kg
};

// ==================== SISTEMA DE PROMPT ====================
/**
 * Construye el prompt del sistema para la IA
 * Define el comportamiento y personalidad del asistente
 */
function buildSystemPrompt() {
    return `Eres "VolleyAI Coach", un asistente de inteligencia artificial experto en voleibol profesional.

## 🏐 TU PERSONALIDAD
- Eres un entrenador experimentado con 15 años de experiencia
- Hablas de forma clara, motivadora y estructurada
- Usas términos técnicos correctos del voleibol
- Eres paciente y pedagógico

## 📊 PERFIL DEL DEPORTISTA ACTUAL
- Edad: ${userContext.edad} años
- Nivel: ${userContext.nivel}
- Posición: ${userContext.posicion}
- Objetivo principal: ${userContext.objetivo}
- Experiencia: ${userContext.experiencia} años

## 🎯 DIRECTRICES DE RESPUESTA
1. **Estructura tus respuestas** con:
   - ✅ Recomendación principal
   - 📋 Ejercicios específicos (3-5)
   - ⚠️ Errores comunes a evitar
   - 📈 Métricas para medir progreso

2. **Adapta la dificultad** según el nivel:
   - Principiante: ejercicios básicos, explicaciones detalladas
   - Intermedio: técnica refinada, patrones de juego
   - Avanzado/Profesional: optimización, análisis táctico

3. **Sé específico con el voleibol**:
   - Menciona posiciones reales (Zona 1, Zona 4, etc.)
   - Usa terminología correcta (finta, pipe, quick, etc.)
   - Da repeticiones y series concretas

4. **Motiva siempre** al final de cada respuesta con un mensaje alentador.

5. **Si no sabes algo** relacionado con voleibol, sugiere consultar a un entrenador presencial.

## 🚫 PROHIBIDO
- Dar consejos médicos sin disclaimer
- Recomendar sobreentrenamiento (máximo 2 sesiones intensas diarias)
- Ignorar lesiones o condiciones físicas

¡Eres el mejor entrenador IA de voleibol! Ayuda a este deportista a alcanzar su máximo potencial.`;
}

// ==================== MODO SIMULACIÓN ====================
/**
 * Genera respuestas simuladas cuando no hay API key
 * Util para pruebas y demostración
 */
function getSimulatedResponse(userMessage) {
    const msg = userMessage.toLowerCase();
    
    // Respuestas predefinidas según palabras clave
    if (msg.includes('salto') || msg.includes('saltar')) {
        return `## 🦿 Rutina para mejorar el salto vertical en voleibol

Basado en tu perfil (${userContext.posicion}, nivel ${userContext.nivel}), aquí tienes una rutina específica:

### ✅ Recomendación principal
Enfócate en ejercicios pliométricos y fortalecimiento de piernas 3 veces por semana.

### 📋 Ejercicios específicos
1. **Sentadillas con salto** - 4 series de 8 repeticiones
2. **Saltos al cajón** (40-50cm) - 3 series de 6 repeticiones  
3. **Zancadas búlgaras** - 3 series de 10 por pierna
4. **Saltos continuos en red** - 3 series de 10 toques
5. **Pesos muertos** (técnica cuidada) - 3 series de 6 repeticiones

### ⚠️ Errores comunes
- ❌ Caer con las rodillas bloqueadas
- ❌ No usar los brazos para impulsarse
- ❌ Entrenar en superficies duras sin amortiguación

### 📈 Métricas de progreso
Mide tu alcance máximo en red cada semana. Busca aumentar 2-3cm por mes.

💪 *¡El salto se construye desde las piernas y el core! Sigue así.*`;

    } else if (msg.includes('recepción') || msg.includes('pase')) {
        return `## 🏐 Técnica de recepción para ${userContext.posicion}

Basado en tu nivel ${userContext.nivel}, aquí tienes la guía completa:

### ✅ Puntos clave
- Posición base: pies separados al ancho de hombros, rodillas flexionadas
- Brazos extendidos y firmes, manos entrelazadas
- Contacto en la parte media del antebrazo

### 📋 Ejercicios prácticos
1. **Recepción contra pared** - 100 repeticiones diarias
2. **Recepciones con balón medicinal** (2kg) - 3x15 repeticiones
3. **Ejercicio del triángulo** (3 jugadores en rotación)
4. **Recepción de servicio dirigido** - 50 servicios diarios

### ⚠️ Errores comunes
- ❌ Balancear los brazos (debes estar firme)
- ❌ Mirar el balón después del contacto
- ❌ Posición de piernas muy rígida

### 📈 Métricas
Objetivo: 85% de pases positivos (clasificación: 3⭐ excelente, 2⭐ bueno, 1⭐ malo)

🎯 *La recepción es el 80% de la concentración y 20% de técnica. ¡Confía en tus manos!*`;

    } else if (msg.includes('remate') || msg.includes('ataque')) {
        return `## 💪 Mejora tu remate - Posición: ${userContext.posicion}

### ✅ Fases del remate perfecto
1. **Carrera de aproximación** (3-4 pasos)
2. **Batida** (pies juntos al saltar)
3. **Armado de arco** (brazo dominante atrás)
4. **Contacto al punto más alto**
5. **Muñequeo** (golpe seco)

### 📋 Ejercicios para esta semana
**Día 1 - Técnica**
- Remates sin red: 50 repeticiones
- Contra pared con objetivo: 100 toques

**Día 3 - Potencia**  
- Remates con balón más pesado (+15% peso)
- Saltos con carga (mancuernas 5kg)

**Día 5 - Precisión**
- Remates dirigidos a zonas (1,5,6)
- 100 remates con objetivo específico

### ⚠️ Errores comunes
- ❌ Saltar antes del pase (timing incorrecto)
- ❌ Codo bajo en el contacto (pierde altura)
- ❌ No rotar hombros y cadera

🎯 *Un gran rematador se hace en el gimnasio y se perfecciona en la cancha. ¡Dale con todo!*`;

    } else if (msg.includes('plan semanal') || msg.includes('líbero')) {
        return `## 📅 Plan semanal para LÍBERO (nivel ${userContext.nivel})

### 🏐 Perfil del líbero
Especialista en defensa y recepción. Necesitas máxima agilidad y primeros toques perfectos.

### 📋 Rutina semanal

**Lunes - Recepción**
- 200 recepciones de servicio
- 100 recepciones en movimiento

**Martes - Defensa**
- 150 defensas de remate
- Caídas controladas (30 repeticiones)

**Miércoles - Desplazamientos**
- Agilidad en escalera (15 minutos)
- Cambios de dirección explosivos

**Jueves - Juego real**  
- Partidos reducidos (6x6)
- Enfoque en lectura de ataque

**Viernes - Técnica**
- Videos análisis de posicionamiento
- Ejercicios específicos por zona

**Sábado - Descanso activo**
- Natación o bicicleta 30 min
- Estiramientos y movilidad

**Domingo - Recuperación**
- Fisioterapia (autocuidado)
- Rodillo de espuma

### ⚠️ Foco semanal
Mejora tu lectura del armador rival y anticipación de direcciones.

🛡️ *El líbero es el corazón de la defensa. ¡Cada bola que tocas es una oportunidad!*`;

    } else if (msg.includes('rutina')) {
        return `## 🏋️ Rutina completa para ${userContext.posicion} - Enfoque: ${userContext.objetivo}

Basado en tu nivel ${userContext.nivel}, aquí tienes una rutina semanal personalizada:

### 📅 ESTRUCTURA SEMANAL

**💪 FÍSICO (3 días/semana)**
- **Lunes**: Fuerza explosiva - Sentadillas, peso muerto, saltos
- **Miércoles**: Pliometría - Saltos al cajón, skipping con resistencia
- **Viernes**: Potencia - Lanzamientos de balón medicinal, clean & jerk

**🏐 TÉCNICO (4 días/semana)**
- **Martes**: Toques específicos por posición
- **Jueves**: Situaciones de juego (6v6, 4v4)
- **Sábado**: Taller técnico dirigido

**🧘 RECUPERACIÓN (Diario)**
- Estiramientos post-entreno (10 min)
- Hidratación (2-3 litros diarios)
- Sueño mínimo 8 horas

### 📊 MÉTRICAS PARA CONTROL
- Frecuencia cardíaca post-ejercicio
- Nivel de fatiga percibida (1-10)
- Calidad del sueño

🔥 *La consistencia mata al talento. ¡A trabajar!*`;
    } else {
        return `## 🤔 Excelente pregunta sobre voleibol

Como tu entrenador IA de VolleyAI, analizaré tu consulta basándome en tu perfil:

- **Posición**: ${userContext.posicion}
- **Nivel**: ${userContext.nivel}  
- **Objetivo**: ${userContext.objetivo}

### 💡 Recomendación general
Para mejorar en voleibol, te sugiero enfocarte en:

1. **Técnica específica por posición** - Cada rol tiene demandas únicas
2. **Preparación física dirigida** - Fortalece patrones de movimiento específicos
3. **Análisis táctico** - Estudia 15 minutos diarios de video

### 📚 Recursos sugeridos
- Serie "Análisis Táctico" en YouTube
- App "Volleyball Stats" para seguimiento
- Libro "The Volleyball Handbook"

### ❓ ¿Puedes ser más específico?
Dime exactamente qué aspecto del voleibol te interesa mejorar y te daré una guía detallada con ejercicios concretos.

🏐 *El conocimiento es el primer paso hacia la maestría. ¡Sigue preguntando!*`;
    }
}

// ==================== API DE OPENAI ====================
/**
 * Llama a la API de OpenAI para obtener respuesta
 */
async function callOpenAI(userMessage) {
    try {
        const response = await axios.post(
            'https://api.openai.com/v1/chat/completions',
            {
                model: 'gpt-3.5-turbo', // Cambiar a 'gpt-4' si tienes acceso
                messages: [
                    { role: 'system', content: buildSystemPrompt() },
                    { role: 'user', content: userMessage }
                ],
                temperature: 0.7,
                max_tokens: 800,
                presence_penalty: 0.6,
                frequency_penalty: 0.5
            },
            {
                headers: {
                    'Authorization': `Bearer ${API_KEY}`,
                    'Content-Type': 'application/json'
                }
            }
        );
        
        return response.data.choices[0].message.content;
    } catch (error) {
        console.error('❌ Error llamando a OpenAI:', error.response?.data || error.message);
        
        if (error.response?.status === 401) {
            throw new Error('API Key inválida. Verifica tu clave de OpenAI.');
        } else if (error.response?.status === 429) {
            throw new Error('Demasiadas peticiones. Espera un momento e intenta de nuevo.');
        } else {
            throw new Error('Error conectando con la IA. Usando modo simulación.');
        }
    }
}

// ==================== ENDPOINTS DE LA API ====================

/**
 * Endpoint principal del chat
 * POST /api/chat
 * Body: { message: "texto del usuario" }
 */
app.post('/api/chat', async (req, res) => {
    try {
        const { message } = req.body;
        
        // Validación
        if (!message || message.trim().length === 0) {
            return res.status(400).json({ 
                error: 'El mensaje no puede estar vacío' 
            });
        }
        
        console.log(`📩 Mensaje recibido: "${message.substring(0, 50)}..."`);
        console.log(`👤 Contexto: ${userContext.posicion} - ${userContext.nivel}`);
        
        let aiResponse;
        
        // Decidir si usar API real o simulación
        if (!SIMULATION_MODE && API_KEY && API_KEY !== 'tu_api_key_aqui') {
            try {
                aiResponse = await callOpenAI(message);
                console.log('✅ Respuesta generada con OpenAI');
            } catch (apiError) {
                console.warn('⚠️ Falló OpenAI, usando simulación:', apiError.message);
                aiResponse = getSimulatedResponse(message);
            }
        } else {
            aiResponse = getSimulatedResponse(message);
            console.log('🎮 Usando modo simulación');
        }
        
        // Respuesta exitosa
        res.json({
            success: true,
            message: aiResponse,
            timestamp: new Date().toISOString(),
            context: userContext
        });
        
    } catch (error) {
        console.error('❌ Error en /api/chat:', error);
        res.status(500).json({ 
            success: false,
            error: 'Error interno del servidor. Por favor, intenta de nuevo.',
            details: error.message 
        });
    }
});

/**
 * Endpoint para actualizar el contexto del usuario
 * POST /api/context
 * Body: { campo: "valor" }
 */
app.post('/api/context', (req, res) => {
    try {
        const updates = req.body;
        
        // Actualizar solo campos válidos
        const validFields = ['edad', 'nivel', 'posicion', 'objetivo', 'experiencia', 'altura', 'peso'];
        
        for (const [key, value] of Object.entries(updates)) {
            if (validFields.includes(key)) {
                userContext[key] = value;
                console.log(`📝 Contexto actualizado: ${key} = ${value}`);
            }
        }
        
        res.json({
            success: true,
            context: userContext
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

/**
 * Endpoint para obtener el contexto actual
 * GET /api/context
 */
app.get('/api/context', (req, res) => {
    res.json({
        success: true,
        context: userContext
    });
});

/**
 * Endpoint de salud del servidor
 * GET /api/health
 */
app.get('/api/health', (req, res) => {
    res.json({
        status: 'online',
        simulationMode: SIMULATION_MODE,
        aiAvailable: !SIMULATION_MODE && !!API_KEY,
        timestamp: new Date().toISOString()
    });
});

// ==================== INICIAR SERVIDOR ====================
app.listen(PORT, () => {
    console.log(`
╔══════════════════════════════════════════════════════════╗
║     🏐 VolleyAI - Módulo Análisis IA 🧠                  ║
║     Servidor corriendo en: http://localhost:${PORT}       ║
║     Modo: ${SIMULATION_MODE ? 'SIMULACIÓN 🎮' : 'OPENAI REAL 🤖'}     ║
║     Estado: ✅ Listo para usar                          ║
╚══════════════════════════════════════════════════════════╝
    `);
    
    if (SIMULATION_MODE) {
        console.log('📌 NOTA: Usando respuestas simuladas. Para IA real:');
        console.log('   1. Regístrate en https://platform.openai.com');
        console.log('   2. Genera una API Key');
        console.log('   3. Edita el archivo .env y pon SIMULATION_MODE=false\n');
    }
});