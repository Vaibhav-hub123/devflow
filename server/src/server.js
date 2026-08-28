require('dotenv').config()
const app = require('./app')
const connectDB = require('./config/database')
const port = process.env.port;

connectDB().then(() => {
    app.listen(port,()=>{
        console.log(`Server is running on port : ${port}`)
    })
})