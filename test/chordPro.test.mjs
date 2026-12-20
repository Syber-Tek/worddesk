import assert from 'node:assert/strict'
import { parseChordPro, isChordProFile } from '../src/lib/chordPro.js'

const sample = `{title: Amazing Grace}
{artist: John Newton}
{key: G}

{comment: Verse 1}
Amazing [G]grace, how [C]sweet the sound
That saved a [G]wretch like [D]me

{soc}
I once was [G]lost, but now am found
{eoc}`

const song = parseChordPro(sample)

assert.equal(song.title, 'Amazing Grace')
assert.equal(song.author, 'John Newton')
assert.ok(!song.lyrics.includes('['), 'chords are stripped')
assert.ok(!song.lyrics.includes('{'), 'directives are stripped')
assert.ok(song.lyrics.includes('Amazing grace, how sweet the sound'))
assert.ok(song.lyrics.includes('I once was lost, but now am found'))
assert.ok(isChordProFile('song.cho'))
assert.ok(isChordProFile('C:\\songs\\Hymn.ChordPro'))
assert.ok(!isChordProFile('song.sng'))

// A file with no metadata still yields usable lyrics.
const bare = parseChordPro('Just [C]lyrics here')
assert.equal(bare.title, '')
assert.equal(bare.lyrics, 'Just lyrics here')

console.log('chordPro: all assertions passed')
