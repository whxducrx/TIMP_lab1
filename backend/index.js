require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');
const basicAuth = require('./middlewares/auth');

const DB_PATH = path.join(__dirname, process.env.DB_NAME);

const app = express();

app.use(cors({origin: process.env.CORS_ORIGIN, credentials: true}));
app.use(express.json());

app.post('/api/login', basicAuth, (req, res) => {
    res.json({success: true, user: req.user, message: 'auth success'});
});

async function readData(){
    try{
        const data = await fs.readFile(DB_PATH, 'utf8');
        return JSON.parse(data);
    }catch(error){
        console.log(error);
        return {incidents: []};
    }
}

async function writeData(data){
    try{
        await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
    }catch(error){
        console.log(error);
    }
}

function getCurrentDate(){
    return new Date().toLocaleDateString('ru-RU');
}

app.get('/api/incidents', async (req, res) => {
    try{
        const data = await readData();
        res.json(data.incidents);
    }catch(error){
        res.status(500).json({error: 'Ошибка при получении данных'});
    }
});

app.post('/api/incidents', async (req, res) => {
    try{
        const data = await readData();
        const incidentId = Math.max(...data.incidents.map(inc => inc.id)) + 1;
        const newIncident = {
            id: incidentId,
            title: req.body.title,
            ship: req.body.ship,
            type: req.body.type,
            placement: req.body.placement,
            description: req.body.description || '',
            criticality: req.body.criticality,
            status: 'Открыт',
            created_at: new Date().toLocaleDateString('ru-RU'),
            resolved_at: ''
        };

        data.incidents.push(newIncident);
        await writeData(data);
        res.status(201).json(newIncident);
    }catch(error){
        res.status(500).json({error: 'Internal server error'});
    }
});

app.get('/api/incidents/:id', async (req, res) => {
    try{
        const id = parseInt(req.params.id);
        const data = await readData();
        const incident = data.incidents.find(inc => inc.id === id);
        if(!incident){
            return res.status(404).json({error: 'Инцидент не найден'});
        }
        res.json(incident);
    }catch(error){
        res.status(500).json({error: 'Internal server error'});
    }
});

app.put('/api/incidents/:id', async (req, res) => {
    try{
        const id = parseInt(req.params.id);
        const data = await readData();
        const index = data.incidents.findIndex(inc => inc.id === id);
        if(index === -1){
            return res.status(404).json({error: 'Инцидент не найден'});
        }
        
        const currentIncident = data.incidents[index];
        let resolvedAt = req.body.resolved_at || '';
        if(req.body.status === 'Закрыт' && !resolvedAt){
            resolvedAt = getCurrentDate();
        }
        
        const updatedIncident = {
            id: id,
            title: req.body.title !== undefined ? req.body.title : '',
            ship: req.body.ship !== undefined ? req.body.ship : '',
            type: req.body.type !== undefined ? req.body.type : '',
            placement: req.body.placement !== undefined ? req.body.placement : '',
            description: req.body.description !== undefined ? req.body.description : '',
            criticality: req.body.criticality !== undefined ? req.body.criticality : 'Средняя',
            status: req.body.status !== undefined ? req.body.status : 'Открыт',
            created_at: req.body.created_at !== undefined ? req.body.created_at : currentIncident.created_at,
            resolved_at: resolvedAt
        };
        
        data.incidents[index] = updatedIncident;
        await writeData(data);
        res.json(updatedIncident);
    }catch(error){
        res.status(500).json({error: 'Internal server error'});
    }
});

// app.patch('/api/incidents/:id', async (req, res) => {
//     try{
//         const id = parseInt(req.params.id);
//         const data = await readData();
//         const index = data.incidents.findIndex(inc => inc.id === id);
//         if(index === -1){
//             return res.status(404).json({error: 'Инцидент не найден'});
//         }
        
//         const currentIncident = data.incidents[index];
//         let resolvedAt = currentIncident.resolved_at;
//         if(req.body.status === 'Закрыт' && !currentIncident.resolved_at){
//             resolvedAt = getCurrentDate();
//         }
        
//         const updatedIncident = {
//             ...currentIncident,
//             ...req.body,
//             resolved_at: resolvedAt,
//             id: id
//         };  
//         data.incidents[index] = updatedIncident;
//         await writeData(data);
//         res.json(updatedIncident);
//     }catch(error){
//         res.status(500).json({error: 'Internal server error'});
//     }
// });

app.delete('/api/incidents/:id', async (req, res) => {
    try{
        const id = parseInt(req.params.id);
        const data = await readData();
        const isExist = data.incidents.some(inc => inc.id === id);
        if(!isExist){
            return res.status(404).json({error: 'Инцидент не найден'});
        }
        
        data.incidents = data.incidents.filter(inc => inc.id !== id);
        await writeData(data);
        res.status(200).json({message: 'Инцидент удален', id: id});
    }catch(error){
        res.status(500).json({error: 'Internal server error'});
    }
});

const PORT = process.env.PORT;
app.listen(PORT, () => console.log(`listen on ${PORT}`));