import dotenv from "dotenv";
dotenv.config();
//----------------
import {MongoClient,ObjectId} from "mongodb";

function conectar(){
    return MongoClient.connect(process.env.MONGO_URL);
}


export function buscarUsuario(usuario){
    return new Promise((ok,ko) => {

        let conexion = null;

        conectar()
        .then( conexMongo => {
            conexion = conexMongo;
            let coleccion = conexion.db("colores").collection("usuarios");
            return coleccion.findOne({usuario});
        })
        .then( usuario => ok(usuario))
        .catch( e => ko({ error : "error en bbdd" }) )
        .finally(() => {
            if(conexion){
                conexion.close();
            }
        });
    });
}

export function leerColores(usuario){
    return new Promise((ok,ko) => {

        let conexion = null;

        conectar()
        .then( conexMongo => {
            conexion = conexMongo;
            let coleccion = conexion.db("colores").collection("colores");
            return coleccion.find({usuario}).toArray();
        })
        .then( colores => ok(colores))
        .catch( e => ko({ error : "error en bbdd" }) )
        .finally(() => {
            if(conexion){
                conexion.close();
            }
        });
    });
}

export function crearColor(obj){
    return new Promise((ok,ko) => {

        let conexion = null;

        conectar()
        .then( conexMongo => {
            conexion = conexMongo;
            let coleccion = conexion.db("colores").collection("colores");
            return coleccion.insertOne(obj);
        })
        .then( resultado => ok(resultado.insertedId))
        .catch( e => ko({ error : "error en bbdd" }) )
        .finally(() => {
            if(conexion){
                conexion.close();
            }
        });
    });
}

export function borrarColor(id){
    return new Promise((ok,ko) => {

        let conexion = null;

        conectar()
        .then( conexMongo => {
            conexion = conexMongo;
            let coleccion = conexion.db("colores").collection("colores");
            return coleccion.deleteOne({ _id : new ObjectId(id) });
        })
        .then( resultado => ok(resultado.deletedCount))
        .catch( e => ko({ error : "error en bbdd" }) )
        .finally(() => {
            if(conexion){
                conexion.close();
            }
        });
    });
}

export function actualizarColor(id,objCambios){
    return new Promise((ok,ko) => {

        let conexion = null;

        conectar()
        .then( conexMongo => {
            conexion = conexMongo;
            let coleccion = conexion.db("colores").collection("colores");
            return coleccion.updateOne({ _id : new ObjectId(id) }, { $set : objCambios });
        })
        .then( resultado => {
            let {matchedCount,modifiedCount} = resultado;
            ok({matchedCount,modifiedCount});
        })
        .catch( e => ko({ error : "error en bbdd" }) )
        .finally(() => {
            if(conexion){
                conexion.close();
            }
        });
    });
}



