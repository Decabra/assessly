const { default: mongoose } = require('mongoose')
const Library = require('../models/libraryModel')
const Quiz = require('../models/quizModel')
const Category = require('../models/categoryModel')
// const fs = require('fs')
// const { parse } = require('csv-parse')

exports.createQuestion = async function (body) {
    return await Library.create({
        statement: body.statement,
        imageUrl: body.imageUrl,
        marks: body.marks,
        difficulty: body.difficulty,
        time: body.time,
        category: body.category,
        options: body.options
    })
}

exports.getAllQuestions = async function () {
    return await Library.find()
}

exports.getAllCategoryQuestions = async function (categoryId) {
    return await Library.find({ category: categoryId })
}

exports.updateLibrary = async function (id, body) {
    const { statement, imageUrl, difficulty, options, category } = body
    const marks = Number(body?.marks)
    const time = Number(body?.time)

    const categoryObject = await Category.findById(category)
    if (categoryObject) {
        const question = await Library.findById(id)
        if (question) {
            question.statement = statement
            question.imageUrl = imageUrl
            question.marks = Number(marks)
            question.difficulty = difficulty
            question.time = Number(time)
            question.options = options
            question.category = category

            return question
        }
    }
    return null
}

exports.deleteLibrary = async function (id) {
    return Library.findByIdAndDelete(id)
}
exports.getQuestionById = async function (id) {
    return Library.findById(id)
}

exports.addLibrary = async function (body) {
    const { statement, imageUrl, difficulty, category, options } = body
    const marks = Number(body.marks)
    const time = Number(body.time)
    const categoryObject = await Category.findById(category)
    if (categoryObject) {
        return await Library.create({
            statement,
            imageUrl,
            marks,
            difficulty,
            time,
            options,
            category
        })
    }
    return null
}

exports.getLibrary = async function (quizId) {
    const quiz = await Quiz.findById(quizId)
    let questions = []
    if (quiz && quiz.totalQuestions >= 3) {
        const categories = quiz.categories
        for (let i = 0; i < categories.length; i++) {
            const category = categories[i]
            const numQuestions = Math.round(quiz.totalQuestions * (category.percentage / 100))
            const categoryQuestions = await Library.aggregate([
                {
                    $match: {
                        $or: [
                            { difficulty: 'E', category: category.categoryId },
                            { difficulty: 'M', category: category.categoryId },
                            { difficulty: 'D', category: category.categoryId }
                        ]
                    }
                },
                { $sample: { size: Number(numQuestions.toFixed()) } },
                { $project: { options: { status: 0 } } }
            ]).exec()
            questions = questions.concat(categoryQuestions)
        }
        return questions
    }
    return null
}

exports.evaluateQuiz = async function (body) {
    const { data } = body
    const results = []
    let correctAnswers = 0
    let totalMarks = 0
    for (let index = 0; index < data.length; index++) {
        if (!mongoose?.Types.ObjectId.isValid(data[index].question)) {
            return null
        }

        const question = await Library.findById(data[index].question)
        if (!question) {
            return null
        }
        const option = await question.options.find(
            (opt) => opt.id === data[index].value
        )

        if (data[index].value === '') {
            results.push(0)
            totalMarks += question.marks
            continue
        }
        else if (option.status === true) {
            results.push(question.marks)
            correctAnswers += 1
            totalMarks += question.marks
        }
        else {
            results.push(0)
            totalMarks += question.marks
        }
    }

    const marks = results.reduce((sum, num) => sum + num)
    return {
        totalMarks,
        obtainedMarks: marks,
        correctlyAnswered: correctAnswers,
        incorrectAnswers: data.length - correctAnswers
    }
}

exports.getOneQuestion = async function (quiz) {
    const categories = quiz.categories.map(c => c.categoryId)
    const randomCategoryId = categories[Math.floor(Math.random() * categories.length)]
    const question = await Library.aggregate([
        { $match: { category: randomCategoryId } },
        { $sample: { size: 1 } }
    ])
    return question[0]
}

// add csv to db
// const readCSVData = async () =>
//     new Promise((resolve, reject) => {
//         const data = []
//         fs.createReadStream('csv_demo/Question Library.csv')
//             .pipe(parse({ delimiter: ',', from_line: 2 }))
//             .on('data', function (row) {
//                 data.push(row)
//             })
//             .on('error', function (error) {
//                 console.log(error.message)
//                 reject(error)
//             })
//             .on('end', function async() {
//                 console.log('parsed csv data:')
//                 resolve(data)
//             })
//     })

// const sleep = ms => new Promise(r => setTimeout(r, ms))

// exports.insertData = async () => {
//     await sleep(20000)
//     const data = await readCSVData()
//     for (let i = 0; i < data.length; i++) {
//         const statement = data[i][0]
//         const imageUrl = data[i][1]
//         const difficulty = data[i][8][0]
//         console.log('data:', statement, imageUrl, difficulty)
//         let question = 0
//         try {
//             question = await Library.create({
//                 statement,
//                 imageUrl,
//                 difficulty,
//                 category: '63d0e0dbeba496b364062e88'
//             })
//             console.log('question made')
//         }
//         catch (error) {
//             console.warn(error)
//         }

//         console.warn('question.id made:', question.id)
//         const q = await Library.findById(question.id)
//         console.warn('question fetched:', question.id)
//         if (data[i][2] === '') {
//             console.log('EMPTY')
//         } else { q.options.push({ value: data[i][2] }) }
//         if (data[i][3] === '') {
//             console.log('EMPTY')
//         } else { q.options.push({ value: data[i][3] }) }
//         if (data[i][4] === '') {
//             console.log('EMPTY')
//         } else { q.options.push({ value: data[i][4] }) }
//         if (data[i][5] === '') {
//             console.log('EMPTY')
//         } else { q.options.push({ value: data[i][5] }) }

//         console.log('options added')

//         let category = await Category.findOne({ name: data[i][7] }).exec()
//         console.warn('category got:')
//         if (!category) {
//             category = await Category.create({ name: data[i][7] })
//             console.warn('category made:', category.id)
//         }
//         q.category = category.id
//         console.warn('category assigned', data[i][6], statement)
//         if (data[i][6] === 'A') {
//             q.options[0].status = true
//         }
//         else if (data[i][6] === 'B') {
//             q.options[1].status = true
//         }
//         else if (data[i][6] === 'C') {
//             q.options[2].status = true
//         }
//         else if (data[i][6] === 'D') {
//             q.options[3].status = true
//         }
//         console.log('idhr tak agya')
//         await q.save()
//         console.warn('saved!')
//     }
//     console.log(data.length, 'read .All done')
//     return true
// }
