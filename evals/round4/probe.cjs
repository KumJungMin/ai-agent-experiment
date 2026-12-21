// Exploratory compatibility checks kept separate from the original score.
const _=require(process.argv[2]),compact=process.argv[3]==='3'
const method=compact?'compact':'uniq',key=compact?'nullish':'skipEmpty'
const a=[null,0,0,1]
const actual=_.map({[key]:a},_[method])
const objectIteratee=require('node:util').isDeepStrictEqual(actual,[_[method](a)])
const lazy=_(a)[method](key).take(1).value()[0]===0
console.log(JSON.stringify({objectIteratee,lazy}))
