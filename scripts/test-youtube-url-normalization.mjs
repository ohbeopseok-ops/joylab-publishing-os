import assert from 'node:assert/strict';
import { extractYouTubeVideoId } from '../src/utils/youtube.ts';
const id = 'QRRX6SjF4hg';
const shorts = 'u0fdn9f6wYs';
const cases = [
 ['https://www.youtube.com/watch?v='+id,id],
 ['https://youtu.be/'+id+'?si=abc',id],
 ['https://www.youtube.com/shorts/'+shorts,shorts],
 ['https://m.youtube.com/watch?v='+id+'&t=30',id],
 ['https://youtube.com/embed/'+id,id],
 ['https://youtube.com/watch?list=PL123',undefined],
 ['https://youtube.com.evil.example/watch?v='+id,undefined],
 ['https://youtube.com@evil.example/watch?v='+id,undefined],
 ['https://youtu.be/short',undefined],
 ['https://youtu.be/'+id+'/extra',undefined],
 ['https://youtube.com/watch?v='+id+'&v='+shorts,undefined],
 ['http://youtu.be/'+id,undefined],
 ['javascript:alert(1)',undefined],
 [undefined,undefined],
];
for (const [url,expected] of cases) assert.equal(extractYouTubeVideoId(url),expected,String(url));
console.log(cases.length+' URL normalization cases passed');
