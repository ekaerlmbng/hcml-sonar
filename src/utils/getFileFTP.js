const ftp = require("basic-ftp")
const { PassThrough } = require("stream")

exports.getData = async (connection, file, authSapData= { username: "", password: "" }) => {
    const client = new ftp.Client()

    try {
        await client.access({
            host: connection.ashost,
            user: authSapData.username,
            password: authSapData.password,
            port: connection.saprouter || 21,
            secure: false
        })


        return await new Promise(async (resolve, reject) => {
            const stream = new PassThrough()
            const rows = []
            let buffer = "" // 🔥 WAJIB

            stream.on("data", chunk => {
                buffer += chunk.toString("utf8")

                const lines = buffer.split(/\r?\n/)
                buffer = lines.pop() // simpan sisa baris

                for (const line of lines) {
                    if (line.trim()) {
                        rows.push(line.trim())
                    }
                }
            })

            stream.on("end", () => {
                // push sisa buffer kalau ada
                if (buffer.trim()) {
                    rows.push(buffer.trim())
                }
                resolve(rows)
            })

            stream.on("error", err => {
                reject(err)
            })

            try {
                await client.downloadTo(
                    stream,
                    `/invimart/${file}`
                )
            } catch (err) {
                reject(err)
            }
        })
    } catch (err) {
        throw err
    } finally {
        client.close()
    }
}
