exports.parseManufacture = async (data) => {
    return data
        .filter(line => typeof line === "string" && line.includes(";"))
        .map(line => {
            const parts = line.split(";")
            const manufacture_code = parts[0]?.trim() || null
            const manufacture_name = parts[1]?.trim() || parts[2]?.trim() || null
            const filter_type = parts[3]?.trim() || null

            if (!manufacture_name) return null
            if (filter_type !== "MNFR") return null

            return {
                manufacture_code,
                manufacture_name
            }
        })
        .filter(Boolean)
}
