// BACnet Protocol Buffer
//

/*
 * Definitions for BACnet Protocol Buffers
 *
 *
 */

//#include "port_types.h"
//#include "bpaddr.h"

var LINK_MSTP_MAX_FOOTER = 3;
var LINK_PTP_MAX_FOOTER = 2;
var LINK_BIP_MAX_HEADER = 10;
var LINK_MSTP_MAX_HEADER = 8;
var LINK_ARCNET_MAX_HEADER = 10;
var LINK_LON_MAX_HEADER = 19;
var LINK_ETHER_MAX_HEADER = 0;
var LINK_PTP_MAX_HEADER = 6;
var NPDU_MAX_HEADER = 25;
var APDU_MAX_HEADER = 0;
var NPDU_RESERVE_HEAD = LINK_BIP_MAX_HEADER;
var NPDU_RESERVE_TAIL = 3;
var APDU_RESERVE_HEAD = PDU_MAX_HEADER + NPDU_RESERVE_HEAD;
var APDU_RESERVE_TAIL = NPDU_RESERVE_TAIL;

var BROADCAST_TYPE = {
  BCAST_NONE: 0,
  BCAST_LOCAL: 1,
  BCAST_REMOTE: 2,
  BCAST_GLOBAL: 3
};

var BP_CHANNEL_DIRECTION = {
  BPC_IN: 1,
  BPC_OUT: 2
};


function BPBuffer(buf) {


  this.buff = buf;
  this.next = null;
  this.prev = null;

  /*   */
  this.error = false;
  this.type = 0;
  this.channel = 0;
  this.length = 0;

  /*  ICI */
  this.destination_address = null;
  this.source_address = null;
  this.security_parametees = null;

  this.network_port = -1;
  this.is_broadcast = false;

  /* control information flags */
  this.is_expecting_reply = false;
  this.is_serivce_message = false;
  this.has_source_address = false;
  this.has_destination_address = false;

  this.hop_count = 0;
  this.network_priority = 0;

  // offsets
  this.lnk_header = 0;
  this.net_header = 0;
  this.app_header = 0;
  this.tag_header = 0;

  /* private= */
  //	uint16_t        headers_end[0];
  /* public= */

  this.tail = 0;     /* end of the data                  */
  this.end = 0;      /* end of the data buffer           */
  this.head = 0;     /* start of data buffer             */
  this.data = 0;     /* start of the data                */
  this.truesize = 0;

}


BPBuffer.from = function (size) {

  if (size instanceof Buffer) {
    return BPBuffer_init(size, size.length);
  }
  if (typeof size === 'number') {
    return Buffer.alloc(size);
  }

};


BPBuffer.alloc = function (size) {

  var data = new Buffer(size);
  var bpb = new BPBuffer(data);

  if (!data || !bpb) {
    return null;
  }

  return BPBuffer_init(bpb, size);

};

function BPBuffer_init(bpb, size) {

  /* Account for allocated memory = bpb  */
  bpb.truesize = size;
  bpb.data = 0;
  bpb.tail = 0;
  bpb.end = size;

  return bpb;

}


BPBuffer.prototype.reset_tail_offset = function () {
  this.tail = this.data;
};

BPBuffer.prototype.set_tail_offset = function (offset) {
  this.tail = this.data + offset;
};

// reset

BPBuffer.prototype.reset_tag_header = function () {
  this.tag_header = this.data;
};

BPBuffer.prototype.reset_app_header = function () {
  this.app_header = this.data;
};

BPBuffer.prototype.reset_net_header = function () {
  this.net_header = this.data;
};

BPBuffer.prototype.reset_link_header = function () {
  this.lnk_header = this.data;
};


//  Add data to an struct bp_buff

BPBuffer.prototype.put = function (length) {
  var pos = bpb.tail_pointer();
  bpb.tail += length;
  bpb.length += length;
  assert(bpb.tail <= bpb.end);
  return pos;
}

BPBuffer.prototype.push = function (length) {
  bpb.data -= length;
  bpb.length += length;
  assert(bpb.data >= bpb.head);
  return bpb.data;
}

BPBuffer.prototype.pull = function (length) {
  assert(bpb.length >= length);
  var pos = bpb.data;
  bpb.length -= length;
  bpb.data += length;
  return pos;
}

/**
 *	headroom - bytes at buffer head
 *
 *	Return the number of bytes of free space at the head of an bp_buff.
 */
BPBuffer.prototype.headroom = function () {
  return this.data;
};

/**
 *	bpb_tailroom - bytes at buffer end
 *
 *	Return the number of bytes of free space at the tail of an bp_buff
 */
BPBuffer.prototype.tailroom = function () {
  return this.end - this.tail;
};

/**
 *	bpb_reserve - adjust headroom
 *	@len= bytes to move
 *
 *	Increase the headroom of an empty &struct bp_buff by reducing the tail
 *	room. This is only allowed for an empty buffer.
 */
BPBuffer.prototype.reserve = function (length) {
  this.data += length;
  this.tail += length;
  return this;
};


BPBuffer.prototype.trim = function (length) {
  if (this.length > length) {
    this.length = length;
    this.tail = this.data + length;
  }
  assert(this.tail <= this.end);
};

// put Int

BPBuffer.prototype.putInt8 = function (value) {
  this.buf.writeInt8(value, this.put(1));
};

BPBuffer.prototype.putInt16 = function (value) {
  this.buf.writeInt16BE(value, this.put(2));
};

BPBuffer.prototype.putInt32 = function (value) {
  this.buf.writeInt32BE(value, this.put(4));
};

// put UInt

BPBuffer.prototype.putUInt8 = function (value) {
  this.buf.writeUInt8(value, this.put(1));
};

BPBuffer.prototype.putUInt16 = function (value) {
  this.buf.writeUInt16BE(value, this.put(2));
};

BPBuffer.prototype.putUInt32 = function (value) {
  this.buf.writeUInt32BE(value, this.put(4));
};

// push Int

BPBuffer.prototype.pushInt8 = function (value) {
  this.buf.writeInt8(value, this.push(1));
};

BPBuffer.prototype.pushInt16 = function (value) {
  this.buf.writeInt16BE(value, this.push(2));
};

BPBuffer.prototype.pushInt32 = function (value) {
  this.buf.writeInt32BE(value, this.push(4));
};

// push UInt

BPBuffer.prototype.pushUInt8 = function (value) {
  this.buf.writeUInt8(value, this.push(1));
};

BPBuffer.prototype.pushUInt16 = function (value) {
  this.buf.writeUInt16BE(value, this.push(2));
};

BPBuffer.prototype.pushUInt32 = function (value) {
  this.buf.writeUInt32BE(value, this.push(4));
};

// pull Int

BPBuffer.prototype.pullInt8 = function () {
  return this.buf.readInt8(this.pull(1));
};

BPBuffer.prototype.pullInt16 = function () {
  return this.buf.readInt16BE(this.pull(2));
};

BPBuffer.prototype.pullInt32 = function () {
  return this.buf.readInt32BE(this.pull(4));
};

// pull UInt

BPBuffer.prototype.pullUInt8 = function () {
  return this.buf.readUInt8(this.pull(1));
};

BPBuffer.prototype.pullUInt16 = function () {
  return this.buf.readUInt16BE(this.pull(2));
};

BPBuffer.prototype.pullUInt32 = function () {
  return this.buf.readUInt32BE(this.pull(4));
};

// Buffer Ops

BPBuffer.prototype.pullBuffer = function (length, target, targetStart) {

  length = length || this.length;

  var pos = this.pull(length);

  if (!target) {
    target = Buffer.alloc(length);
    targetStart = 0;
  }

  this.buf.copy(target, targetStart, pos, pos + length);
  return target;
};

BPBuffer.prototype.pushBuffer = function (length, target, targetStart) {
  var pos = this.push(length);
  return target.copy(this.buf, pos, targetStart, targetStart + length);
};

BPBuffer.prototype.putBuffer = function (length, target, targetStart) {
  var pos = this.put(length);
  return target.copy(this.buf, pos, targetStart, targetStart + length);
};


BPBuffer.prototype.get = function () {
  return this.buf.slice(this.data, this.tail);
};


