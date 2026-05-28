import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import cors from "cors";
import {buscarUsuario,leerColores,crearColor,borrarColor,actualizarColor}  from "./datos.js"

function autorizar(peticion,respuesta,siguiente){
    
    let {authorization} =  peticion.headers;

    if(authorization == undefined){
        return respuesta.sendStatus(401);
    }

    let posibleToken = authorization.split(" ");

    if(posibleToken[0] != "Bearer" || !posibleToken[1]){
        return siguiente(true);
    }


    jwt.verify(posibleToken[1],process.env.SECRET, (error,datos) => {
        if(error){
            return respuesta.sendStatus(401);
        }
        peticion.usuario = datos.id;
        siguiente();
    });
}

const servidor = express();

servidor.use(cors());

servidor.use(express.json());

//servidor.use(express.static("./front"));

servidor.post("/login", async (peticion,respuesta,siguiente) => {
    let {usuario,password} = peticion.body;

    if(usuario == undefined || password == undefined){
        return siguiente(true);
    }

    let usuarioBBDD = await buscarUsuario(usuario);

    if(!usuarioBBDD){
        return respuesta.sendStatus(401);
    }

    let valido = await bcrypt.compare(password, usuarioBBDD.password);

    if(!valido){
        return respuesta.sendStatus(403);
    }

    let token = jwt.sign({ id : usuarioBBDD._id },process.env.SECRET);

    respuesta.json({token});
});

servidor.use(autorizar);

servidor.get("/colores", async (peticion,respuesta) => {
    try{

        let colores = await leerColores(peticion.usuario);

        respuesta.json(colores);

    }catch(e){

       respuesta.status(500);
       
       respuesta.json({ error : "error en el servidor" });

    }
});

servidor.post("/nuevo", async (peticion,respuesta, siguiente) => {

    let {r,g,b} = peticion.body;

    let rgb = [r,g,b];

    let i = 0;

    let valido = true;

    while(valido && i < rgb.length){
        valido = /^\d{1,3}$/.test(rgb[i]) && Number(rgb[i]) <= 255; 
        i++;
    }

    if(!valido){
        return siguiente(true);
    }

    try{

        let {usuario} = peticion;

        let _id = await crearColor({r,g,b,usuario});

        respuesta.status(201);

        respuesta.json({_id});

    }catch(e){

       respuesta.status(500);
       
       respuesta.json({ error : "error en el servidor" });

    }
});

servidor.delete("/borrar/:id", async (peticion,respuesta,siguiente) => {
    
    let {id} = peticion.params;

    let valido = /^[0-9a-f]{24}$/.test(id);

    if(!valido){
        return siguiente();
    }

    try{

        let cantidad = await borrarColor(id);

        if(!cantidad){
            return siguiente();
        }
    
        respuesta.sendStatus(204);// no content

    }catch(e){

       respuesta.status(500);
       
       respuesta.json({ error : "error en el servidor" });

    }
});

servidor.put("/actualizar/:id", async (peticion,respuesta,siguiente) => {

    let {id} = peticion.params;

    let valido = /^[0-9a-f]{24}$/.test(id);

    if(!valido){
        return siguiente();
    }

    let {r,g,b} = peticion.body;

    let rgb = [r,g,b].map( n => {
        let isUndefined = n == undefined;   
        let valido = /^\d{1,3}$/.test(n) && Number(n) < 255;
        return { valido, isUndefined }
    });

    let i = 0;

    valido = true;

    let claves = ["r","g","b"];

    let objActualizar = {};

    while(valido && i < rgb.length){
        if(!rgb[i].isUndefined){
            valido = rgb[i].valido;
            if(valido){
                objActualizar[claves[i]] = peticion.body[claves[i]];
            } 
        } 
        i++;
    }


    if(!valido){
        return siguiente(true);
    }


    try{

        let {matchedCount} = await actualizarColor(peticion.params.id,objActualizar);

        if(!matchedCount){
            return siguiente();
        }


        respuesta.sendStatus(204);// no content

    }catch(e){

       respuesta.status(500);
    
       respuesta.json({ error : "error en el servidor" });

    }
});

servidor.use((error,peticion,respuesta,siguiente) => {
    respuesta.status(400); // 400 --> bad request 
    respuesta.json({ error : "error en la petición" });
});

servidor.use((peticion,respuesta) => {
    respuesta.status(404); //not found
    respuesta.json({ error : "recurso no encontrado" });
});



servidor.listen(process.env.PORT);


