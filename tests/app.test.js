import test from 'node:test'; // here node:test  [provide testing functionality]
import assert from 'node:assert'; // here node:assert [check wheather an expected result matches the actual result]
import request from 'supertest';

import app from '../app.js';
import { Rss } from 'lucide';



// test define individual test
// assert.strictEqual() check wheather two values are strictly equal


/*test('FinSight basic test', () =>{
    assert.strictEqual(2 + 2, 4);
})
*/

test('should return 400 when no tickers are provided ', async () => {
    const response = await request(app)
        .post('/api/report')
        .send({ tickers: [] });


    assert.strictEqual(response.status, 400);

    assert.deepStrictEqual(response.body, {
        error: 'Add at least one NSE/BSE ticker.'
    })


})

test('Should return 400 when tickers property is missing', async () => {
    const response = await request(app)
        .post('/api/report')
        .send({});

    assert.strictEqual(response.status, 400);

    assert.deepStrictEqual(response.body, {
        error: 'Add at least one NSE/BSE ticker.'
    });
});


test('Should return 400 when more than 4 tickers are provided', async () =>{
    const response = await request(app)
    .post('/api/report')
    .send({
        tickers: ['TCS', 'INFY', 'RELIANCE', 'HDFC', 'ITC']
    })

    assert.strictEqual(response.status, 400)
    assert.deepStrictEqual(response.body, {
        error: 'You can compare up to 4 tickers at once.'
    })
})


test('should remove duplicate tickers', async () => {
    const response = await request(app)
    .post('/api/report')
    .send({
        tickers: ['RELIANCE', 'TCS', 'RELIANCE', 'INFY']
    })

    assert.strictEqual(response.status, 200)
    assert.deepStrictEqual(response.body.tickers, [
        'RELIANCE',
        'TCS',
        'INFY'
    ])
})

test('Should convert tickers to uppercase and remove extra spaces', async () => {
    const response = await request(app)
    .post('/api/report')
    .send({
        tickers: [' reliance ', 'tcs', ' infy ']
    })

    assert.strictEqual(response.status, 200)
    assert.deepStrictEqual(response.body.tickers, [
        'RELIANCE', 
        'TCS', 
        'INFY'
    ])
})