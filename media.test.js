import {test} from 'node:test';
import assert from 'node:assert/strict';
import {youtubeId,localAsset} from './src/media.js';
test('YouTube watch, share, embed and Shorts links',()=>{
 const id='aBcDeFg1234';
 for(const url of ['https://www.youtube.com/watch?v='+id+'&t=30','https://youtu.be/'+id+'?si=abc','https://www.youtube.com/embed/'+id,'https://youtube.com/shorts/'+id]) assert.equal(youtubeId(url),id);
});
test('Invalid URLs and impostor domains are rejected',()=>{
 for(const url of ['', 'not a url','https://youtube.com.example.org/watch?v=aBcDeFg1234','https://youtube.com/watch?v=short']) assert.equal(youtubeId(url),null);
});
test('Asset locations resolve from root and subpaths',()=>{
 assert.equal(localAsset('assets/videos/short-1.mp4'),'/assets/videos/short-1.mp4');
 assert.equal(localAsset('/assets/video.mp4','/portfolio/'),'/portfolio/assets/video.mp4');
 assert.equal(localAsset('https://example.com/abc'), 'https://example.com/abc');
});
